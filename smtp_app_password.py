from socket import *
import ssl
import base64
import getpass

def test_gmail_app_password():
    """Test Gmail with App Password"""
    
    print("Gmail App Password Setup Required:")
    print("1. Go to https://myaccount.google.com/security")
    print("2. Enable 2-Step Verification if not already enabled")
    print("3. Go to App passwords section")
    print("4. Generate an app password for 'Mail'")
    print("5. Use that 16-character password below")
    print()
    
    app_password = input("Enter your Gmail App Password (16 characters): ")
    
    # Email message content
    msg = "\r\n I love computer networks!"
    endmsg = "\r\n.\r\n"
    
    # Gmail credentials
    username = "kaustubhrajput46@gmail.com"
    password = app_password
    
    # Gmail SMTP settings
    mailserver = "smtp.gmail.com"
    mailport = 587
    
    try:
        # Create socket and connect
        clientSocket = socket(AF_INET, SOCK_STREAM)
        clientSocket.connect((mailserver, mailport))
        
        recv = clientSocket.recv(1024).decode()
        print("Server response:", recv)
        
        # Send HELO
        heloCommand = 'HELO Alice\r\n'
        clientSocket.send(heloCommand.encode())
        recv1 = clientSocket.recv(1024).decode()
        print("HELO response:", recv1)
        
        # Send STARTTLS
        starttlsCommand = 'STARTTLS\r\n'
        clientSocket.send(starttlsCommand.encode())
        recvTLS = clientSocket.recv(1024).decode()
        print("STARTTLS response:", recvTLS)
        
        # Wrap with SSL
        context = ssl.create_default_context()
        clientSocket = context.wrap_socket(clientSocket, server_hostname=mailserver)
        
        # Send HELO again
        heloCommand2 = 'HELO Alice\r\n'
        clientSocket.send(heloCommand2.encode())
        recv_helo2 = clientSocket.recv(1024).decode()
        print("HELO after STARTTLS response:", recv_helo2)
        
        # Authenticate
        authCommand = 'AUTH LOGIN\r\n'
        clientSocket.send(authCommand.encode())
        recv_auth = clientSocket.recv(1024).decode()
        print("AUTH LOGIN response:", recv_auth)
        
        # Send username
        username_b64 = base64.b64encode(username.encode()).decode()
        clientSocket.send((username_b64 + '\r\n').encode())
        recv_user = clientSocket.recv(1024).decode()
        print("Username response:", recv_user)
        
        # Send password
        password_b64 = base64.b64encode(password.encode()).decode()
        clientSocket.send((password_b64 + '\r\n').encode())
        recv_pass = clientSocket.recv(1024).decode()
        print("Password response:", recv_pass)
        
        if recv_pass[:3] != '235':
            print("❌ Authentication failed with App Password")
            return False
        
        print("✅ Authentication successful!")
        
        # Send email
        mailFrom = 'MAIL FROM: <kaustubhrajput46@gmail.com>\r\n'
        clientSocket.send(mailFrom.encode())
        recv2 = clientSocket.recv(1024).decode()
        print("MAIL FROM response:", recv2)
        
        rcptTo = 'RCPT TO: <krajput34074@ucumberlands.edu>\r\n'
        clientSocket.send(rcptTo.encode())
        recv3 = clientSocket.recv(1024).decode()
        print("RCPT TO response:", recv3)
        
        dataCommand = 'DATA\r\n'
        clientSocket.send(dataCommand.encode())
        recv4 = clientSocket.recv(1024).decode()
        print("DATA response:", recv4)
        
        subject = "Subject: Test Email from SMTP Client Lab\r\n"
        fromHeader = "From: kaustubhrajput46@gmail.com\r\n"
        toHeader = "To: krajput34074@ucumberlands.edu\r\n"
        emailBody = subject + fromHeader + toHeader + msg
        clientSocket.send(emailBody.encode())
        
        clientSocket.send(endmsg.encode())
        recv5 = clientSocket.recv(1024).decode()
        print("Message end response:", recv5)
        
        if recv5[:3] == '250':
            print("🎉 EMAIL SENT SUCCESSFULLY!")
            print("✅ Check krajput34074@ucumberlands.edu inbox!")
            
        quitCommand = 'QUIT\r\n'
        clientSocket.send(quitCommand.encode())
        recv6 = clientSocket.recv(1024).decode()
        print("QUIT response:", recv6)
        
        clientSocket.close()
        return True
        
    except Exception as e:
        print(f"Error: {e}")
        return False

if __name__ == "__main__":
    test_gmail_app_password()
