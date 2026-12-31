import smtplib
from email.mime.text import MIMEText
import random
import string

otp_store = {}

def generate_otp(length=6):
    return ''.join(random.choices(string.digits, k=length))

def send_code_email(email):
    otp = generate_otp()
    otp_store[email] = otp

    sender = "securesyncteam@gmail.com"
    subject = "SecureSync Login Code"
    body = (
        f"Hi there,\n\n"
        f"We received a login attempt for your SecureSync account.\n"
        f"If this was you, please enter the following code to proceed:\n\n"
        f"Login Code: {otp}\n\n"
        f"If you did not attempt to log in, please secure your account immediately.\n\n"
        f"— The SecureSync Team"
    )

    msg = MIMEText(body)
    msg['Subject'] = subject
    msg['From'] = sender
    msg['To'] = email

    server = smtplib.SMTP_SSL("smtp.gmail.com", 465)
    server.login(sender, "onov mrjv rczx wfen")
    server.send_message(msg)
    server.quit()

    return {"success": True, "message": "Login code sent to your email."}

def send_verification_email(email):
    otp = generate_otp()
    otp_store[email] = otp

    sender = "securesyncteam@gmail.com"
    subject = "SecureSync Email Verification"
    body = (
        f"Hi there,\n\n"
        f"Thank you for creating an account with SecureSync!\n"
        f"We received a request to verify your email address for your SecureSync account.\n"
        f"To complete your registration, please verify your email address by using the code below:\n\n"
        f"Verification Code: {otp}\n\n"
        f"If you did not sign up for a SecureSync account, please ignore this email.\n\n"
        f"— The SecureSync Team"
    )

    msg = MIMEText(body)
    msg['Subject'] = subject
    msg['From'] = sender
    msg['To'] = email

    server = smtplib.SMTP_SSL("smtp.gmail.com", 465)
    server.login(sender, "onov mrjv rczx wfen")
    server.send_message(msg)
    server.quit()

    return {"success": True, "message": "Verification email sent."}

def send_reset_email(email):
    otp = generate_otp()
    otp_store[email] = otp

    sender = "securesyncteam@gmail.com"
    subject = "SecureSync Password Reset"
    body = (
    f"Hi there,\n\n"
    f"We received a request to reset the password for your SecureSync account.\n"
    f"Use the code below to proceed with resetting your password:\n\n"
    f"Reset Code: {otp}\n\n"
    f"If you didn't request a password reset, you can ignore this email.\n\n"
    f"— The SecureSync Team"
    )

    msg = MIMEText(body)
    msg['Subject'] = subject
    msg['From'] = sender
    msg['To'] = email

    server = smtplib.SMTP_SSL("smtp.gmail.com", 465)
    server.login(sender, "onov mrjv rczx wfen")
    server.send_message(msg)
    server.quit()

    return {"success": True, "message": "Reset password email sent."}

def verify_otp(email, code):
    if otp_store.get(email) == code:
        del otp_store[email]
        return True
    return False