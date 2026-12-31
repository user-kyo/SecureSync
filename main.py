import eel

from utils.database import init_db, get_user_details, create_account, login_account, verify_mail, reset_mail, verify_code, update_email, update_verification, update_password, get_categories, add_category, add_account, get_accounts_by_category, get_all_accounts_for_user, decrypt_password, toggle_mfa, delete_account
from utils.trie import TrieSearch
trie_search = TrieSearch()

eel.init('web')

AES_KEY = b'ThisIsA32ByteLongKeyForAES256!!!'

init_db()

@eel.expose
def fetch_user_data(identifier):
    return get_user_details(identifier)

@eel.expose
def create_account_exposed(username, email, password):
    return create_account(username, email, password)

@eel.expose
def login_account_exposed(identifier, password):
    return login_account(identifier, password)

@eel.expose
def verify_mail_exposed(email):
    return verify_mail(email)

@eel.expose
def reset_mail_exposed(email):
    return reset_mail(email)

@eel.expose
def verify_code_exposed(email, code):
    return verify_code(email, code)

@eel.expose
def update_email_exposed(current_email, new_email):
    return update_email(current_email, new_email)

@eel.expose
def update_verification_exposed(email):
    return update_verification(email)

@eel.expose
def update_password_exposed(email, new_password):
    return update_password(email, new_password)

@eel.expose
def get_categories_exposed(username):
    return get_categories(username)

@eel.expose
def add_category_exposed(username, category_name, icon_url):
    return add_category(username, category_name, icon_url)

@eel.expose
def add_account_exposed(username, account_name, account_username, account_password, category):
    return add_account(username, account_name, account_username, account_password, category)

@eel.expose
def get_accounts_by_category_exposed(username, category_name):
    return get_accounts_by_category(username, category_name)

@eel.expose
def search_accounts_trie_exposed(username, prefix):
    accounts = get_all_accounts_for_user(username)
    matched = trie_search.search(accounts, prefix)
    return matched

@eel.expose
def decrypt_password_exposed(encrypted_password):
    return decrypt_password(encrypted_password)

@eel.expose
def toggle_mfa_exposed(identifier):
    return toggle_mfa(identifier)

@eel.expose
def delete_account_exposed(identifier):
    return delete_account(identifier)

# eel.start('log_in.html', size=(480, 812), block=False)
eel.start('log_in.html', size=(375, 812), mode='edge')
# eel.start('main.html', size=(375, 812), mode='edge', block=False)

while True:
    eel.sleep(1)