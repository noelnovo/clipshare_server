; A window that shows a new QR code, to connect one more phone, or makes the file
; for another computer. The installer puts it in the Start menu. It is an NSIS
; program without anything to install, so that it needs no terminal.

Unicode true
SetCompressor /SOLID lzma
ManifestDPIAware true
RequestExecutionLevel user

!include "MUI2.nsh"
!include "LogicLib.nsh"
!include "nsDialogs.nsh"

Name "Plusboard"
Caption "Connect to Plusboard"
OutFile "..\dist\plusboard-connect.exe"
BrandingText " "
ShowInstDetails nevershow
AutoCloseWindow true

!define PLUSBOARD_EXE "$EXEDIR\plusboard.exe"
!include "qr-page.nsh"

Page custom ConnectPage ConnectPageLeave
!insertmacro MUI_PAGE_INIT
!insertmacro MUI_PAGE_FUNCTION_FULLWINDOW
!insertmacro MUI_LANGUAGE "English"

Function ConnectPage
  !insertmacro CreateQrPage
  !insertmacro MakeQrCode
  ${If} $QrImage == ""
    MessageBox MB_ICONINFORMATION "There is no code to show.$\r$\n$\r$\n$1$\r$\nTo change the settings, run the Plusboard installer again."
    Quit
  ${EndIf}
  !insertmacro ShowQrImage
  !insertmacro QrPageText 8u 26u "Scan this code with your phone"
  CreateFont $1 "$(^Font)" "11" "700"
  SendMessage $0 ${WM_SETFONT} $1 0
  !insertmacro QrPageText 40u 60u "In Plusboard on the phone, go to Settings and tap Scan certificate/key QR.$\r$\n$\r$\nEach phone needs a new code. It holds a private key, so do not share a picture of it."
  !insertmacro QrPageText 112u 26u "To connect another computer, save a file and copy it there."
  ${NSD_CreateButton} $R3 140u 70u 14u "&Save the file..."
  Pop $0
  ${NSD_OnClick} $0 SaveFile
  GetDlgItem $0 $HWNDPARENT 1
  SendMessage $0 ${WM_SETTEXT} 0 "STR:Close"
  GetDlgItem $0 $HWNDPARENT 2
  ShowWindow $0 ${SW_HIDE}
  Call muiPageLoadFullWindow
  nsDialogs::Show
  Call muiPageUnloadFullWindow
  !insertmacro DeleteQrCode
FunctionEnd

Function ConnectPageLeave
  !insertmacro DeleteQrCode
  Quit
FunctionEnd

Function SaveFile
  Pop $0
  nsDialogs::SelectFileDialog save "plusboard-computer.p12" "Plusboard certificate|*.p12"
  Pop $0
  ${If} $0 == ""
    Return
  ${EndIf}
  nsExec::ExecToStack '"${PLUSBOARD_EXE}" pair --file "$0"'
  Pop $1
  Pop $2
  ${If} $1 == 0
    MessageBox MB_ICONINFORMATION "Saved. On the other computer, choose this file in the Plusboard installer.$\r$\n$\r$\nIt holds a private key, so delete it when you finish."
  ${Else}
    MessageBox MB_ICONSTOP "The file could not be saved.$\r$\n$\r$\n$2"
  ${EndIf}
FunctionEnd

; NSIS wants a section, although this program installs nothing.
!pragma warning disable 8000
Section
SectionEnd
