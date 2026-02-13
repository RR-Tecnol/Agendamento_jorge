@echo off
cd /d "c:\Users\Administrador\Downloads\greens-agendamento-pro\agendamento-juiz"
"C:\Program Files\Git\bin\git.exe" init
"C:\Program Files\Git\bin\git.exe" config user.name "RR-Tecnol"
"C:\Program Files\Git\bin\git.exe" config user.email "admin@agendamento.com"
"C:\Program Files\Git\bin\git.exe" add .
"C:\Program Files\Git\bin\git.exe" commit -m "Initial commit - Sistema de Agendamento com Admin Panel"
"C:\Program Files\Git\bin\git.exe" branch -M main
"C:\Program Files\Git\bin\git.exe" remote add origin https://github.com/RR-Tecnol/Agendamento_jorge.git
"C:\Program Files\Git\bin\git.exe" push -u origin main
pause
