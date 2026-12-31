import sqlite3

from utils.aes256 import encrypt, decrypt
from utils.mailer import send_code_email, send_verification_email, send_reset_email, verify_otp
from utils.argon2 import hash_password, verify_password
from utils.insertion import insertion_sort

DB_PATH = 'vault.db'
AES_KEY = b'ThisIsA32ByteLongKeyForAES256!!!'

def init_db():
    conn = sqlite3.connect(DB_PATH)
    conn.execute("PRAGMA foreign_keys = ON")
    cursor = conn.cursor()

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS master_accounts (
            username TEXT UNIQUE NOT NULL,
            email TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL,
            is_email_verified BOOLEAN NOT NULL DEFAULT 0,
            is_mfa_on BOOLEAN NOT NULL DEFAULT 0
        )
    """)

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS categories (
            username TEXT NOT NULL,
            category_name TEXT NOT NULL,
            icon_url TEXT,
            UNIQUE(username, category_name),
            FOREIGN KEY (username) REFERENCES master_accounts(username) ON DELETE CASCADE
        )
    """)

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS accounts (
            username TEXT NOT NULL,
            account_name TEXT NOT NULL,
            account_username TEXT NOT NULL,
            account_password TEXT NOT NULL,
            category TEXT NOT NULL,
            FOREIGN KEY (username, category) REFERENCES categories(username, category_name) ON DELETE CASCADE,
            FOREIGN KEY (username) REFERENCES master_accounts(username) ON DELETE CASCADE
        )
    """)

    conn.commit()
    conn.close()

def get_user_details(identifier):
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()

    cursor.execute("""
        SELECT username, email, is_email_verified, is_mfa_on
        FROM master_accounts
        WHERE username = ? OR email = ?
    """, (identifier, identifier))

    result = cursor.fetchone()
    conn.close()

    if result:
        return {
            'username': result[0],
            'email': result[1],
            'isEmailVerified': bool(result[2]),
            'isMfaOn': bool(result[3])
        }
    return None

def create_account(username, email, password):
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()

    cursor.execute("""
        SELECT 1
        FROM master_accounts
        WHERE username = ?
    """, (username,))
    
    if cursor.fetchone():
        conn.close()
        return {"success": False, "message": "Username already exists."}

    cursor.execute("""
        SELECT 1
        FROM master_accounts
        WHERE email = ?
    """, (email,))

    if cursor.fetchone():
        conn.close()
        return {"success": False, "message": "Email already exists."}

    hashed_password = hash_password(password)

    cursor.execute(
        "INSERT INTO master_accounts (username, email, password) VALUES (?, ?, ?)",
        (username, email, hashed_password)
    )
    conn.commit()
    conn.close()

    return {"success": True}

def login_account(identifier, password):
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()

    cursor.execute("""
        SELECT password, username, email, is_mfa_on
        FROM master_accounts
        WHERE username = ? OR email = ?
    """, (identifier, identifier))
    
    result = cursor.fetchone()
    conn.close()
    
    if result:
        hashed_password, username, email, is_mfa_on = result

        if verify_password(hashed_password, password):
            if is_mfa_on:
                send_code_email(email)
                return {"success": False, "mfa_required": True, "message": "A login code has been sent to your email."}
            return {"success": True}
        else:
            return {"success": False, "message": "Incorrect password."}
    else:
        return {"success": False, "message": "Account not found."}

def verify_mail(email):
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()

    cursor.execute("""
        SELECT 1
        FROM master_accounts
        WHERE email = ?
    """, (email,))

    result = cursor.fetchone()
    conn.close()

    if not result:
        return {"success": False, "message": "Email not found."}
    return send_verification_email(email)

def reset_mail(email):
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()

    cursor.execute("""
        SELECT is_email_verified
        FROM master_accounts
        WHERE email = ?
    """, (email,))

    result = cursor.fetchone()
    conn.close()

    if not result:
        return {"success": False, "message": "Email not found."}
    
    is_verified = result[0]
    if not is_verified:
        return {"success": False, "message": "Email is not yet verified."}
    
    return send_reset_email(email)

def verify_code(email, code):
    verified = verify_otp(email, code)
    if verified:
        return {"success": True}
    return {"success": False, "message": "Invalid OTP."}

def update_email(current_email, new_email):
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()

    cursor.execute("""
        SELECT 1 FROM master_accounts
        WHERE email = ?
    """, (new_email,))

    if cursor.fetchone():
        conn.close()
        return {"success": False, "message": "Email already in use."}
    
    cursor.execute("""
        UPDATE master_accounts
        SET email = ?, is_email_verified = 0
        WHERE email = ?
    """, (new_email, current_email))

    conn.commit()
    conn.close()

    return {"success": True, "message": "Email updated. Please verify the new address."}

def update_verification(email):
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()

    cursor.execute("""
        UPDATE master_accounts
        SET is_email_verified = 1
        WHERE email = ?
    """, (email,))

    conn.commit()
    conn.close()

    return {"success": True, "message": "Email marked as verified."}

def update_password(email, new_password):
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    
    hashed_password = hash_password(new_password)
    cursor.execute("""
        UPDATE master_accounts
        SET password = ?
        WHERE email = ?
    """, (hashed_password, email))

    conn.commit()
    conn.close()

    return {"success": True, "message": "Password updated successfully."}

def get_categories(username):
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()

    cursor.execute("""
        SELECT category_name, icon_url
        FROM categories
        WHERE username = ?
    """, (username,))

    rows = cursor.fetchall()
    conn.close()

    return [{"name": row[0], "icon": row[1]} for row in rows]

def add_category(username, category_name, icon_url):
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()

    cursor.execute("""
        SELECT category_name, icon_url FROM categories
        WHERE username = ?
    """, (username,))
    categories = cursor.fetchall()

    categories.append((category_name, icon_url))

    insertion_sort(categories, key=lambda x: x[0])

    cursor.execute("DELETE FROM categories WHERE username = ?", (username,))
    for name, icon in categories:
        cursor.execute("""
            INSERT INTO categories (username, category_name, icon_url)
            VALUES (?, ?, ?)
        """, (username, name, icon))

    conn.commit()
    conn.close()

    return {"success": True, "message": "Category added and sorted."}

def add_account(username, account_name, account_username, account_password, category):
    conn = sqlite3.connect(DB_PATH)
    conn.execute("PRAGMA foreign_keys = ON")
    cursor = conn.cursor()

    cursor.execute("""
        SELECT 1 FROM categories
        WHERE username = ? AND category_name = ?
    """, (username, category))
    
    if cursor.fetchone() is None:
        conn.close()
        return {"success": False, "message": f"Category '{category}' does not exist for user '{username}'."}
    
    cursor.execute("""
        SELECT account_name, account_username, account_password, category
        FROM accounts
        WHERE username = ?
    """, (username,))
    existing_accounts = cursor.fetchall()

    encrypted_password = encrypt(account_password, AES_KEY)
    existing_accounts.append((account_name, account_username, encrypted_password, category))

    insertion_sort(existing_accounts, key=lambda x: x[0])

    cursor.execute("DELETE FROM accounts WHERE username = ?", (username,))
    for acc_name, acc_user, acc_pass, acc_cat in existing_accounts:
        cursor.execute("""
            INSERT INTO accounts (username, account_name, account_username, account_password, category)
            VALUES (?, ?, ?, ?, ?)
        """, (username, acc_name, acc_user, acc_pass, acc_cat))

    conn.commit()
    conn.close()

    return {"success": True, "message": "Account added and sorted successfully."}

def get_accounts_by_category(username, category_name):
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()

    cursor.execute("""
        SELECT account_name, account_username, account_password
        FROM accounts
        WHERE username = ? AND category = ?
    """, (username, category_name))
    
    rows = cursor.fetchall()
    conn.close()

    return [
        {"account_name": row[0], "account_username": row[1], "account_password": row[2]}
        for row in rows
    ]

def get_all_accounts_for_user(username):
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()

    cursor.execute("""
        SELECT account_name, account_username, account_password
        FROM accounts
        WHERE username = ?
    """, (username,))
    
    rows = cursor.fetchall()
    conn.close()

    return [
        {"account_name": r[0], "account_username": r[1], "account_password": r[2]}
        for r in rows
    ]

def decrypt_password(encrypted_password):
    return decrypt(encrypted_password, AES_KEY)

def toggle_mfa(identifier):
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()

    cursor.execute("""
        SELECT is_mfa_on FROM master_accounts 
        WHERE email = ?
    """, (identifier,))
    result = cursor.fetchone()

    current_mfa = result[0]
    new_mfa = 0 if current_mfa else 1

    cursor.execute("""
        UPDATE master_accounts SET is_mfa_on = ?
        WHERE email = ?
    """, (new_mfa, identifier))
    conn.commit()
    conn.close()

    return {"success": True, "newStatus": bool(new_mfa)}

def delete_account(identifier):
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()

    cursor.execute("""
        DELETE FROM master_accounts
        WHERE username = ? OR email = ?
    """, (identifier, identifier))

    conn.commit()
    conn.close()

    return {"success": True, "message": "Account deleted successfully."}