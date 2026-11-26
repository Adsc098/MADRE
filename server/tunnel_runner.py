"""
SICEP - Gestor de Túnel Mundial con Detección Automática de Link
==================================================================
Ejecuta cloudflared o ngrok, detecta el enlace público generado,
lo copia al portapapeles y crea un acceso directo en el Escritorio.
"""

import os
import sys
import subprocess
import re
import time

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CLOUDFLARED = os.path.join(BASE_DIR, 'instaladores', 'cloudflared.exe')

def get_desktop_path():
    try:
        import winreg
        key = winreg.OpenKey(winreg.HKEY_CURRENT_USER, r"Software\Microsoft\Windows\CurrentVersion\Explorer\User Shell Folders")
        path, _ = winreg.QueryValueEx(key, "Desktop")
        return os.path.expandvars(path)
    except Exception:
        return os.path.join(os.path.expanduser("~"), "Desktop")

def set_clipboard(text):
    try:
        p = subprocess.Popen(['clip'], stdin=subprocess.PIPE, shell=True)
        p.communicate(text.encode('latin1', errors='ignore'))
    except Exception:
        pass

def main():
    print("=" * 66)
    print("       SICEP - GENERADOR DE CONEXION MUNDIAL PARA MAESTRAS        ")
    print("=" * 66)
    print()

    if not os.path.exists(CLOUDFLARED):
        print(f"[!] Error: No se encontro {CLOUDFLARED}")
        input("\nPresiona Enter para salir...")
        return

    print("[*] Iniciando tunel seguro hacia http://localhost:3000...")
    print("[*] Conectando con los servidores mundiales de Cloudflare...")
    print()

    proc = subprocess.Popen(
        [CLOUDFLARED, "tunnel", "--url", "http://localhost:3000"],
        stdout=subprocess.PIPE,
        stderr=subprocess.STDOUT,
        text=True,
        bufsize=1
    )

    found_url = None
    desktop = get_desktop_path()
    link_file = os.path.join(desktop, "LINK_PARA_MAESTRAS.txt")

    for line in iter(proc.stdout.readline, ''):
        # Buscar enlace trycloudflare.com
        match = re.search(r'(https://[a-zA-Z0-9\-]+\.trycloudflare\.com)', line)
        if match and not found_url:
            found_url = match.group(1)
            set_clipboard(found_url)
            
            # Guardar enlace en archivo de texto en el Escritorio
            try:
                with open(link_file, 'w', encoding='utf-8') as f:
                    f.write("==================================================================\n")
                    f.write("      ENLACE OFICIAL SICEP PARA LAS MAESTRAS (DESDE CASA)\n")
                    f.write("==================================================================\n\n")
                    f.write(f"LINK PARA ENVIAR POR WHATSAPP:\n")
                    f.write(f"👉 {found_url}\n\n")
                    f.write("DATOS DE ACCESO:\n")
                    f.write("* Usuario: cchavarria\n")
                    f.write("* Contrasena: 2026\n\n")
                    f.write("* NOTA: La computadora del servidor debe seguir encendida con el\n")
                    f.write("  servidor activo para que este enlace funcione.\n")
                    f.write("==================================================================\n")
            except Exception as fe:
                pass

            print()
            print("*" * 66)
            print("  >>> ¡ENLACE PUBLICO MUNDIAL GENERADO CON EXITO! <<<")
            print("*" * 66)
            print()
            print("  LINK PARA COMPARTIR A LAS MAESTRAS (POR WHATSAPP):")
            print(f"  👉  {found_url}")
            print()
            print("  [✓] ¡El link ya se copio a tu portapapeles! (Solo dale 'Pegar' en WhatsApp)")
            print(f"  [✓] Tambien se guardo en tu Escritorio: LINK_PARA_MAESTRAS.txt")
            print()
            print("*" * 66)
            print("  ⚠️ REGLA DE ORO IMPORTANTE:")
            print("  1. NO CIERRES ESTA VENTANA. Si la cierras, se desconecta el link.")
            print("  2. Solo dale al boton MINIMIZAR (el guion - arriba a la derecha).")
            print("  3. Si la cierras y la vuelves a abrir, Cloudflare genera un link nuevo.")
            print("*" * 66)
            print()
            print("[*] Transmitiendo conexion en vivo... (deja esta ventana abierta)")

    proc.wait()

if __name__ == '__main__':
    main()
