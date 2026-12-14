@echo off
rem Eski Dev-C++ (GCC 3.4.2) ile derler; Windows 11'de coken collect2 yerine ld.exe'yi dogrudan kullanir.
cd /d "%~dp0"
set D=C:\Dev-Cpp
set L=%D%\lib\gcc\mingw32\3.4.2

"%D%\bin\gcc.exe" -Wall -c disk_scheduling.c -o disk_scheduling.o || goto hata
"%D%\bin\ld.exe" -Bdynamic -o disk_scheduling.exe "%D%\lib\crt2.o" "%L%\crtbegin.o" -L"%L%" -L"%D%\lib" disk_scheduling.o -lmingw32 -lgcc -lmoldname -lmingwex -lmsvcrt -luser32 -lkernel32 -ladvapi32 -lshell32 -lmingw32 -lgcc -lmoldname -lmingwex -lmsvcrt "%L%\crtend.o" || goto hata
del disk_scheduling.o

echo Derleme basarili. Program calisiyor...
echo.
".\disk_scheduling.exe"
echo.
pause
exit /b

:hata
echo.
echo DERLEME HATASI!
pause
