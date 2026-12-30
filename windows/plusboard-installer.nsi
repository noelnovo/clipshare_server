; Installs Plusboard for the current user. Build it with `make installer`, which
; defines APP_VERSION and APP_VERSION_NUMERIC.
;
; Windows' own tools (netsh, taskkill, schtasks) are console programs. Always run
; them with ${Run}: ExecWait would open a terminal window for each one.

Unicode true
; The two programs are almost the same file. A dictionary larger than one of them
; lets the second one take next to no space.
SetCompressor /SOLID lzma
SetCompressorDictSize 64

!include "MUI2.nsh"
!include "LogicLib.nsh"

!define APP_NAME "Plusboard"
!define UNINSTALL_KEY "Software\Microsoft\Windows\CurrentVersion\Uninstall\${APP_NAME}"
!define DATA_DIR "$APPDATA\plusboard"
!define QR_IMAGE "${DATA_DIR}\certs\android-client.png"
!define SHORTCUT "$SMSTARTUP\${APP_NAME}.lnk"

Name "${APP_NAME}"
OutFile "..\dist\plusboard-${APP_VERSION}-windows-installer.exe"
InstallDir "$LOCALAPPDATA\Plusboard"
InstallDirRegKey HKCU "${UNINSTALL_KEY}" "InstallLocation"
; Only the firewall rules need it.
RequestExecutionLevel admin

VIProductVersion "${APP_VERSION_NUMERIC}"
VIAddVersionKey /LANG=1033 "ProductName" "${APP_NAME}"
VIAddVersionKey /LANG=1033 "CompanyName" "${APP_NAME}"
VIAddVersionKey /LANG=1033 "FileDescription" "${APP_NAME} installer"
VIAddVersionKey /LANG=1033 "FileVersion" "${APP_VERSION}"
VIAddVersionKey /LANG=1033 "LegalCopyright" "MIT License"

!define MUI_WELCOMEPAGE_TEXT "Copy on one device, paste on the other.$\r$\n$\r$\nPlusboard runs in the background and starts when you log in. Your settings are kept if you already use it.$\r$\n$\r$\n$_CLICK"
!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_INSTFILES
!define MUI_FINISHPAGE_TITLE "Plusboard is installed"
!define MUI_FINISHPAGE_TEXT_LARGE
!define MUI_FINISHPAGE_TEXT "It is already running. To connect a phone, open Plusboard on it and scan the QR code of this PC.$\r$\n$\r$\nThe code holds a private key, so do not share a picture of it. You can find it later in:$\r$\n%APPDATA%\plusboard\certs\android-client.png"
!define MUI_FINISHPAGE_RUN
!define MUI_FINISHPAGE_RUN_TEXT "Show the QR code"
!define MUI_FINISHPAGE_RUN_FUNCTION ShowQrCode
!define MUI_PAGE_CUSTOMFUNCTION_SHOW FinishPageShow
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "English"

; 1 when there was no configuration before.
Var FreshInstall

; Runs a console program without a window. Failures are ignored: most of these
; commands remove things that may not exist.
!macro Run COMMAND
  nsExec::Exec '${COMMAND}'
  Pop $0
!macroend
!define Run "!insertmacro Run"

!macro DeleteFirewallRule NAME
  ${Run} '"$SYSDIR\netsh.exe" advfirewall firewall delete rule name="${NAME}"'
!macroend
!define DeleteFirewallRule "!insertmacro DeleteFirewallRule"

; Also removes the block rule that Windows adds when its own prompt is declined.
; A block rule wins over any allow rule.
!macro DeleteProgramRules PROGRAM
  ${Run} '"$SYSDIR\netsh.exe" advfirewall firewall delete rule name=all dir=in program="$INSTDIR\${PROGRAM}"'
!macroend
!define DeleteProgramRules "!insertmacro DeleteProgramRules"

; Every profile, because Windows treats Wi-Fi Direct as a public network.
!macro AllowProgram PROGRAM
  ${DeleteProgramRules} "${PROGRAM}"
  ${Run} '"$SYSDIR\netsh.exe" advfirewall firewall add rule name="${APP_NAME}" dir=in action=allow program="$INSTDIR\${PROGRAM}" profile=any'
!macroend
!define AllowProgram "!insertmacro AllowProgram"

; Stops Plusboard and waits until its files can be replaced.
!macro StopPlusboard
  ${For} $1 1 20
    ; Each time, in case it was still starting.
    ${Run} '"$SYSDIR\taskkill.exe" /F /IM plusboardw.exe /IM plusboard.exe'
    ClearErrors
    Delete "$INSTDIR\plusboardw.exe"
    Delete "$INSTDIR\plusboard.exe"
    ${IfNot} ${Errors}
      ${ExitFor}
    ${EndIf}
    Sleep 250
  ${Next}
!macroend

; Up to 2.3.0, a task and a script started Plusboard, and there was one firewall
; rule for each port.
!macro RemoveOldStartup
  ${Run} '"$SYSDIR\schtasks.exe" /Delete /TN "Plusboard" /F'
  Delete "$INSTDIR\run-plusboard.vbs"
  ${DeleteFirewallRule} "Plusboard WebSocket TCP 40403"
  ${DeleteFirewallRule} "Plusboard WiFi Direct TCP 40403"
  ${DeleteFirewallRule} "Plusboard WiFi Direct P2P TCP 40403"
  ${DeleteFirewallRule} "Plusboard UDP Beacon 40404"
!macroend

; ClipShare is the former name of Plusboard. `plusboard setup` moves its
; configuration, which must not be in use.
Function RemoveClipShare
  ${Run} '"$SYSDIR\schtasks.exe" /Delete /TN "ClipShare" /F'
  ${Run} '"$SYSDIR\taskkill.exe" /F /IM clipshare.exe'
  ${DeleteFirewallRule} "clipshare.exe"
  ${DeleteFirewallRule} "ClipShare daemon"
  ${DeleteFirewallRule} "ClipShare WebSocket TCP 40403"
  ${DeleteFirewallRule} "ClipShare WiFi Direct TCP 40403"
  ${DeleteFirewallRule} "ClipShare WiFi Direct P2P TCP 40403"
  ${DeleteFirewallRule} "ClipShare UDP Beacon 40404"
  Sleep 1000
  Delete "$LOCALAPPDATA\ClipShare\clipshare.exe"
  Delete "$LOCALAPPDATA\ClipShare\clipshare-*-windows-amd64.exe"
  Delete "$LOCALAPPDATA\ClipShare\run-clipshare.vbs"
  Delete "$LOCALAPPDATA\ClipShare\uninstall.exe"
  RMDir "$LOCALAPPDATA\ClipShare"
FunctionEnd

Section "Install"
  DetailPrint "Installing ${APP_NAME}..."
  SetDetailsPrint none

  ${If} ${FileExists} "$LOCALAPPDATA\ClipShare\*.*"
  ${OrIf} ${FileExists} "$APPDATA\clipshare\*.*"
    Call RemoveClipShare
  ${EndIf}

  !insertmacro StopPlusboard
  SetOutPath "$INSTDIR"
  ; plusboard.exe is the command line. plusboardw.exe is the same program without
  ; a console, for the background.
  File "/oname=plusboard.exe" "..\dist\plusboard-${APP_VERSION}-windows-amd64.exe"
  File "..\dist\plusboardw.exe"

  ; Moves the ClipShare configuration, or creates one with its certificates. An
  ; existing configuration is not touched.
  ${If} ${FileExists} "${DATA_DIR}\config.toml"
  ${OrIf} ${FileExists} "$APPDATA\clipshare\config.toml"
    StrCpy $FreshInstall 0
  ${Else}
    StrCpy $FreshInstall 1
  ${EndIf}
  nsExec::ExecToStack '"$INSTDIR\plusboard.exe" setup'
  Pop $0
  Pop $1
  ${If} $0 != 0
    MessageBox MB_ICONSTOP "Plusboard could not create its configuration. Run this installer again.$\r$\n$\r$\n$1" /SD IDOK
    SetErrorLevel 1
    Abort
  ${EndIf}

  !insertmacro RemoveOldStartup
  ${AllowProgram} "plusboard.exe"
  ${AllowProgram} "plusboardw.exe"

  CreateShortcut "${SHORTCUT}" "$INSTDIR\plusboardw.exe" "daemon" "" "" SW_SHOWNORMAL "" "Shares the clipboard with your devices"

  WriteUninstaller "$INSTDIR\uninstall.exe"
  WriteRegStr HKCU "${UNINSTALL_KEY}" "DisplayName" "${APP_NAME}"
  WriteRegStr HKCU "${UNINSTALL_KEY}" "DisplayVersion" "${APP_VERSION}"
  WriteRegStr HKCU "${UNINSTALL_KEY}" "DisplayIcon" "$INSTDIR\uninstall.exe"
  WriteRegStr HKCU "${UNINSTALL_KEY}" "Publisher" "${APP_NAME}"
  WriteRegStr HKCU "${UNINSTALL_KEY}" "InstallLocation" "$INSTDIR"
  WriteRegStr HKCU "${UNINSTALL_KEY}" "UninstallString" '"$INSTDIR\uninstall.exe"'
  WriteRegStr HKCU "${UNINSTALL_KEY}" "QuietUninstallString" '"$INSTDIR\uninstall.exe" /S'
  WriteRegDWORD HKCU "${UNINSTALL_KEY}" "NoModify" 1
  WriteRegDWORD HKCU "${UNINSTALL_KEY}" "NoRepair" 1
  SectionGetSize 0 $0
  WriteRegDWORD HKCU "${UNINSTALL_KEY}" "EstimatedSize" $0

  ; Through Explorer, because this installer is elevated and Plusboard must not be.
  Exec '"$WINDIR\explorer.exe" "${SHORTCUT}"'
  SetDetailsPrint both
SectionEnd

; The QR code is offered, and opened by default only the first time.
Function FinishPageShow
  ${IfNot} ${FileExists} "${QR_IMAGE}"
    SendMessage $mui.FinishPage.Run ${BM_SETCHECK} ${BST_UNCHECKED} 0
    ShowWindow $mui.FinishPage.Run ${SW_HIDE}
    SendMessage $mui.FinishPage.Text ${WM_SETTEXT} 0 "STR:It is already running, with the settings that you had."
  ${ElseIf} $FreshInstall == 0
    SendMessage $mui.FinishPage.Run ${BM_SETCHECK} ${BST_UNCHECKED} 0
  ${EndIf}
FunctionEnd

Function ShowQrCode
  Exec '"$WINDIR\explorer.exe" "${QR_IMAGE}"'
FunctionEnd

; The configuration and the certificates belong to the user, and are kept.
Section "Uninstall"
  !insertmacro StopPlusboard
  !insertmacro RemoveOldStartup
  ${DeleteProgramRules} "plusboard.exe"
  ${DeleteProgramRules} "plusboardw.exe"
  Delete "${SHORTCUT}"
  Delete "$INSTDIR\uninstall.exe"
  RMDir "$INSTDIR"
  DeleteRegKey HKCU "${UNINSTALL_KEY}"
SectionEnd
