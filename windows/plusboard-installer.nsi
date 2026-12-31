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
!include "nsDialogs.nsh"
!include "FileFunc.nsh"

!define APP_NAME "Plusboard"
!define UNINSTALL_KEY "Software\Microsoft\Windows\CurrentVersion\Uninstall\${APP_NAME}"
!define DATA_DIR "$APPDATA\plusboard"
!define SHORTCUT "$SMSTARTUP\${APP_NAME}.lnk"
!define CONNECT_SHORTCUT "$SMPROGRAMS\Connect to ${APP_NAME}.lnk"
; The network that Windows makes for Wi-Fi Direct.
!define WIFI_DIRECT_NETWORK "192.168.137.0/24"

Name "${APP_NAME}"
OutFile "..\dist\plusboard-${APP_VERSION}-windows-installer.exe"
InstallDir "$LOCALAPPDATA\Plusboard"
InstallDirRegKey HKCU "${UNINSTALL_KEY}" "InstallLocation"
; Only the firewall rules need it.
RequestExecutionLevel admin
BrandingText "${APP_NAME} ${APP_VERSION}"
ManifestDPIAware true

VIProductVersion "${APP_VERSION_NUMERIC}"
VIAddVersionKey /LANG=1033 "ProductName" "${APP_NAME}"
VIAddVersionKey /LANG=1033 "CompanyName" "${APP_NAME}"
VIAddVersionKey /LANG=1033 "FileDescription" "${APP_NAME} installer"
VIAddVersionKey /LANG=1033 "FileVersion" "${APP_VERSION}"
VIAddVersionKey /LANG=1033 "LegalCopyright" "MIT License"

!define MUI_WELCOMEPAGE_TEXT "Copy on one device, paste on the other.$\r$\n$\r$\nPlusboard runs in the background and starts when you log in.$\r$\n$\r$\n$_CLICK"
!insertmacro MUI_PAGE_WELCOME
Page custom OptionsPage OptionsPageLeave
Page custom ComputerPage ComputerPageLeave
!insertmacro MUI_PAGE_INSTFILES
Page custom QrPage QrPageLeave
!define MUI_FINISHPAGE_TITLE "Plusboard is installed"
!define MUI_FINISHPAGE_TEXT_LARGE
!define MUI_FINISHPAGE_TEXT "It is already running. Now go on with the tutorial of the phone.$\r$\n$\r$\nTo connect more devices, open Connect to Plusboard in the Start menu."
!define MUI_PAGE_CUSTOMFUNCTION_SHOW FinishPageShow
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "English"

; 1 when there was a configuration before.
Var Existing
; 1 to leave that configuration as it is.
Var Keep
; The answers, 1 or 0.
Var Lan
Var WifiDirect
Var Encrypt
Var OtherComputer
Var ComputerAddress
Var ComputerCert
; The remote addresses that the firewall rules allow, for netsh.
Var Addresses
!define PLUSBOARD_EXE "$INSTDIR\plusboard.exe"
!include "qr-page.nsh"

; The controls of the options.
Var KeepBox
Var LanBox
Var WifiDirectBox
Var EncryptBox
Var OtherComputerBox
Var AddressField
Var CertField
Var ScannedBox
Var LaterBox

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

; Every profile, because Windows treats Wi-Fi Direct, and often the Wi-Fi of a
; home, as a public network. The remote addresses are what limits the rule.
!macro AllowProgram PROGRAM
  ${DeleteProgramRules} "${PROGRAM}"
  ${Run} '"$SYSDIR\netsh.exe" advfirewall firewall add rule name="${APP_NAME}" dir=in action=allow program="$INSTDIR\${PROGRAM}" profile=any remoteip=$Addresses'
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

; Sets VAR to 1 or 0 from a "true" in the configuration, or to DEFAULT if it does
; not say.
!macro ReadSetting VAR FILE SECTION DEFAULT
  ReadINIStr $0 "${FILE}" "${SECTION}" "enabled"
  StrCpy $0 $0 4
  ${If} $0 == "true"
    StrCpy ${VAR} 1
  ${ElseIf} $0 == ""
    StrCpy ${VAR} ${DEFAULT}
  ${Else}
    StrCpy ${VAR} 0
  ${EndIf}
!macroend

; Reads /NAME=value from the command line. An option means that the user chose.
!macro ReadOption VAR NAME
  ClearErrors
  ${GetOptions} $R0 "/${NAME}=" $0
  ${IfNot} ${Errors}
    StrCpy ${VAR} $0
    StrCpy $Keep 0
  ${EndIf}
!macroend

Function .onInit
  StrCpy $Lan 1
  StrCpy $WifiDirect 0
  StrCpy $Encrypt 1
  StrCpy $OtherComputer 0
  StrCpy $Existing 0
  StrCpy $R1 ""
  ${If} ${FileExists} "${DATA_DIR}\config.toml"
    StrCpy $R1 "${DATA_DIR}\config.toml"
  ${ElseIf} ${FileExists} "$APPDATA\clipshare\config.toml"
    StrCpy $R1 "$APPDATA\clipshare\config.toml"
  ${EndIf}
  ${If} $R1 != ""
    StrCpy $Existing 1
    !insertmacro ReadSetting $Encrypt $R1 "tls" 0
    !insertmacro ReadSetting $WifiDirect $R1 "wifi_direct" 1
    ; It does nothing without encryption.
    ${If} $Encrypt == 0
      StrCpy $WifiDirect 0
    ${EndIf}
  ${EndIf}
  StrCpy $Keep $Existing
  ReadRegStr $Addresses HKCU "${UNINSTALL_KEY}" "FirewallAddresses"
  ${If} $Addresses == "${WIFI_DIRECT_NETWORK}"
    StrCpy $Lan 0
  ${EndIf}

  ${GetParameters} $R0
  !insertmacro ReadOption $Lan "LAN"
  !insertmacro ReadOption $WifiDirect "WIFIDIRECT"
  !insertmacro ReadOption $Encrypt "ENCRYPT"
  !insertmacro ReadOption $ComputerAddress "COMPUTER"
  !insertmacro ReadOption $ComputerCert "COMPUTERCERT"
  ${If} $ComputerAddress != ""
    StrCpy $OtherComputer 1
  ${EndIf}
FunctionEnd

Function OptionsPage
  !insertmacro MUI_HEADER_TEXT "How will you use Plusboard?" "Give the same answers in the tutorial of the phone."
  nsDialogs::Create 1018
  Pop $0
  StrCpy $R2 0 ; Where the next control goes.
  ${If} $Existing == 1
    ${NSD_CreateCheckbox} 0 0 100% 10u "&Keep the settings that I have"
    Pop $KeepBox
    ${NSD_SetState} $KeepBox $Keep
    ${NSD_OnClick} $KeepBox OptionsChanged
    StrCpy $R2 16
  ${EndIf}
  ${NSD_CreateLabel} 0 "$R2u" 100% 10u "How do your devices connect to this PC?"
  Pop $0
  IntOp $R2 $R2 + 11
  ${NSD_CreateCheckbox} 8u "$R2u" -8u 10u "Over the same &Wi-Fi or router"
  Pop $LanBox
  ${NSD_SetState} $LanBox $Lan
  IntOp $R2 $R2 + 12
  ${NSD_CreateCheckbox} 8u "$R2u" -8u 10u "&Directly, without a router (Wi-Fi Direct)"
  Pop $WifiDirectBox
  ${NSD_SetState} $WifiDirectBox $WifiDirect
  ${NSD_OnClick} $WifiDirectBox OptionsChanged
  IntOp $R2 $R2 + 12
  ${NSD_CreateLabel} 8u "$R2u" -8u 10u "The Windows firewall only lets in what you choose here."
  Pop $0
  IntOp $R2 $R2 + 18
  ${NSD_CreateCheckbox} 0 "$R2u" 100% 10u "&Encrypt what I copy (TLS, recommended)"
  Pop $EncryptBox
  ${NSD_SetState} $EncryptBox $Encrypt
  IntOp $R2 $R2 + 12
  ${NSD_CreateLabel} 8u "$R2u" -8u 10u "The phone scans a QR code once. Wi-Fi Direct is always encrypted."
  Pop $0
  IntOp $R2 $R2 + 18
  ${NSD_CreateCheckbox} 0 "$R2u" 100% 10u "Connect to another &computer that has Plusboard"
  Pop $OtherComputerBox
  ${NSD_SetState} $OtherComputerBox $OtherComputer
  ${NSD_OnClick} $OtherComputerBox OptionsChanged
  Push 0
  Call OptionsChanged
  nsDialogs::Show
FunctionEnd

; Enables what can be chosen now. Called with a control on the stack.
Function OptionsChanged
  Pop $0
  ${If} $Existing == 1
    ${NSD_GetState} $KeepBox $Keep
  ${EndIf}
  IntOp $1 1 - $Keep
  EnableWindow $LanBox $1
  EnableWindow $WifiDirectBox $1
  EnableWindow $OtherComputerBox $1
  ${NSD_GetState} $WifiDirectBox $0
  ${If} $0 == 1
    ${NSD_Check} $EncryptBox
    EnableWindow $EncryptBox 0
  ${Else}
    EnableWindow $EncryptBox $1
  ${EndIf}
  ; There is one more page only when connecting to a computer.
  ${NSD_GetState} $OtherComputerBox $0
  GetDlgItem $2 $HWNDPARENT 1
  ${If} $0 == 1
  ${AndIf} $Keep == 0
    SendMessage $2 ${WM_SETTEXT} 0 "STR:$(^NextBtn)"
  ${Else}
    SendMessage $2 ${WM_SETTEXT} 0 "STR:$(^InstallBtn)"
  ${EndIf}
FunctionEnd

Function OptionsPageLeave
  ${NSD_GetState} $LanBox $Lan
  ${NSD_GetState} $WifiDirectBox $WifiDirect
  ${NSD_GetState} $EncryptBox $Encrypt
  ${NSD_GetState} $OtherComputerBox $OtherComputer
  ${If} $Keep == 0
  ${AndIf} $Lan == 0
  ${AndIf} $WifiDirect == 0
    MessageBox MB_ICONINFORMATION "Choose at least one way to connect your devices."
    Abort
  ${EndIf}
FunctionEnd

Function ComputerPage
  ${If} $Keep == 1
  ${OrIf} $OtherComputer == 0
    Abort
  ${EndIf}
  !insertmacro MUI_HEADER_TEXT "Connect to another computer" "Do this on one of the two computers only."
  nsDialogs::Create 1018
  Pop $0
  ${NSD_CreateLabel} 0 0 100% 10u "Name or IP address of the other computer:"
  Pop $0
  ${NSD_CreateText} 0 12u 60% 13u "$ComputerAddress"
  Pop $AddressField
  ${NSD_CreateLabel} 0 28u 100% 10u "Both computers must use encryption, or neither of them."
  Pop $0
  ${If} $Encrypt == 1
    ${NSD_CreateLabel} 0 48u 100% 10u "The file that it made for this computer (.p12):"
    Pop $0
    ${NSD_CreateText} 0 60u -64u 13u "$ComputerCert"
    Pop $CertField
    ${NSD_CreateButton} -60u 60u 60u 13u "&Browse..."
    Pop $0
    ${NSD_OnClick} $0 BrowseCert
    ${NSD_CreateLabel} 0 78u 100% 36u "To make it, open Connect to Plusboard in the Start menu of the other computer. Copy the file here, for example with a USB stick. It holds a private key, so delete it when you finish."
    Pop $0
  ${EndIf}
  ${NSD_SetFocus} $AddressField
  nsDialogs::Show
FunctionEnd

Function BrowseCert
  Pop $0
  nsDialogs::SelectFileDialog open "" "Plusboard certificate|*.p12"
  Pop $0
  ${If} $0 != ""
    ${NSD_SetText} $CertField $0
  ${EndIf}
FunctionEnd

Function ComputerPageLeave
  ${NSD_GetText} $AddressField $ComputerAddress
  ; The same characters that `plusboard setup` accepts.
  StrCpy $1 0
  ${Do}
    StrCpy $2 $ComputerAddress 1 $1
    ${If} $2 == ""
      ${ExitDo}
    ${EndIf}
    Push $2
    Call IsAddressCharacter
    Pop $2
    ${If} $2 == 0
      StrCpy $1 0
      ${ExitDo}
    ${EndIf}
    IntOp $1 $1 + 1
  ${Loop}
  ${If} $1 == 0
    MessageBox MB_ICONINFORMATION "Write the name or the IP address of the other computer, for example 192.168.1.20."
    Abort
  ${EndIf}
  ${If} $Encrypt == 1
    ${NSD_GetText} $CertField $ComputerCert
    ${IfNot} ${FileExists} "$ComputerCert"
    ${OrIf} $ComputerCert == ""
      MessageBox MB_ICONINFORMATION "Choose the file that the other computer made."
      Abort
    ${EndIf}
  ${EndIf}
FunctionEnd

; Replaces the character on the stack with 1 or 0.
Function IsAddressCharacter
  Exch $R3
  Push $R4
  Push $R5
  StrCpy $R4 0
  ${Do}
    StrCpy $R5 "abcdefghijklmnopqrstuvwxyz0123456789.-_:" 1 $R4
    ${If} $R5 == ""
      StrCpy $R3 0
      ${ExitDo}
    ${EndIf}
    ${If} $R5 == $R3
      StrCpy $R3 1
      ${ExitDo}
    ${EndIf}
    IntOp $R4 $R4 + 1
  ${Loop}
  Pop $R5
  Pop $R4
  Exch $R3
FunctionEnd

; Leaves in $R0 the options for `plusboard setup`, and sets the addresses of the
; firewall rules.
Function ApplyAnswers
  StrCpy $R0 ""
  ${If} $Keep == 1
    ; Up to 2.4.0, the rules allowed every address.
    ${If} $Addresses == ""
      StrCpy $Addresses "any"
    ${EndIf}
    Return
  ${EndIf}

  ${If} $WifiDirect == 1
    StrCpy $R0 "--tls=true --wifi-direct=true"
    StrCpy $Addresses "${WIFI_DIRECT_NETWORK}"
    ${If} $Lan == 1
      StrCpy $Addresses "localsubnet,${WIFI_DIRECT_NETWORK}"
    ${EndIf}
  ${Else}
    StrCpy $Addresses "localsubnet"
    ${If} $Encrypt == 1
      StrCpy $R0 "--tls=true --wifi-direct=false"
    ${Else}
      StrCpy $R0 "--tls=false --wifi-direct=false"
    ${EndIf}
  ${EndIf}
  ${If} $OtherComputer == 1
    StrCpy $R0 '$R0 --peer "$ComputerAddress"'
    ${If} $ComputerCert != ""
      StrCpy $R0 '$R0 --peer-cert "$ComputerCert"'
    ${EndIf}
  ${EndIf}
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
  ; Shows the QR code again, for more phones.
  File "/oname=connect.exe" "..\dist\plusboard-connect.exe"

  ; Moves the ClipShare configuration, and creates or changes the configuration
  ; and its certificates. It touches nothing without options.
  Call ApplyAnswers
  nsExec::ExecToStack '"$INSTDIR\plusboard.exe" setup $R0'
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

  !insertmacro ReadSetting $Encrypt "${DATA_DIR}\config.toml" "tls" 0
  CreateShortcut "${CONNECT_SHORTCUT}" "$INSTDIR\connect.exe" "" "" "" SW_SHOWNORMAL "" "Shows a QR code to connect a phone"
  ; Up to 2.4.0, the private key of the phone stayed here. Paired phones have
  ; their own copy, and new ones get another.
  Delete "${DATA_DIR}\certs\android-client.png"
  Delete "${DATA_DIR}\certs\android-client.p12"
  Delete "${DATA_DIR}\certs\android-client-client.key"
  Delete "${DATA_DIR}\certs\android-client-client.pem"

  CreateShortcut "${SHORTCUT}" "$INSTDIR\plusboardw.exe" "daemon" "" "" SW_SHOWNORMAL "" "Shares the clipboard with your devices"

  WriteUninstaller "$INSTDIR\uninstall.exe"
  WriteRegStr HKCU "${UNINSTALL_KEY}" "DisplayName" "${APP_NAME}"
  WriteRegStr HKCU "${UNINSTALL_KEY}" "DisplayVersion" "${APP_VERSION}"
  WriteRegStr HKCU "${UNINSTALL_KEY}" "DisplayIcon" "$INSTDIR\uninstall.exe"
  WriteRegStr HKCU "${UNINSTALL_KEY}" "Publisher" "${APP_NAME}"
  WriteRegStr HKCU "${UNINSTALL_KEY}" "InstallLocation" "$INSTDIR"
  WriteRegStr HKCU "${UNINSTALL_KEY}" "UninstallString" '"$INSTDIR\uninstall.exe"'
  WriteRegStr HKCU "${UNINSTALL_KEY}" "QuietUninstallString" '"$INSTDIR\uninstall.exe" /S'
  WriteRegStr HKCU "${UNINSTALL_KEY}" "FirewallAddresses" "$Addresses"
  WriteRegDWORD HKCU "${UNINSTALL_KEY}" "NoModify" 1
  WriteRegDWORD HKCU "${UNINSTALL_KEY}" "NoRepair" 1
  SectionGetSize 0 $0
  WriteRegDWORD HKCU "${UNINSTALL_KEY}" "EstimatedSize" $0

  ; Through Explorer, because this installer is elevated and Plusboard must not be.
  Exec '"$WINDIR\explorer.exe" "${SHORTCUT}"'
  SetDetailsPrint both
SectionEnd

; Only after choosing encryption: who keeps the settings has the phone connected.
Function QrPage
  ${If} $Keep == 1
  ${OrIf} $Encrypt == 0
    Abort
  ${EndIf}
  !insertmacro CreateQrPage
  !insertmacro MakeQrCode
  ${If} $QrImage == ""
    Abort
  ${EndIf}
  !insertmacro ShowQrImage
  !insertmacro QrPageText 8u 26u "Scan this code with your phone"
  CreateFont $1 "$(^Font)" "11" "700"
  SendMessage $0 ${WM_SETFONT} $1 0
  !insertmacro QrPageText 40u 68u "Open Plusboard on the phone and follow its tutorial until it asks for this code.$\r$\n$\r$\nIt holds a private key, so it is deleted from this PC when you go on."
  ${NSD_CreateRadioButton} $R3 116u $R5 12u "My phone has &read it"
  Pop $ScannedBox
  SetCtlColors $ScannedBox "" "FFFFFF"
  ${NSD_OnClick} $ScannedBox QrPageAnswered
  ${NSD_CreateRadioButton} $R3 132u $R5 12u "I will do it &later"
  Pop $LaterBox
  SetCtlColors $LaterBox "" "FFFFFF"
  ${NSD_OnClick} $LaterBox QrPageAnswered
  GetDlgItem $0 $HWNDPARENT 1
  EnableWindow $0 0
  ; Plusboard is installed already.
  GetDlgItem $0 $HWNDPARENT 2
  EnableWindow $0 0
  Call muiPageLoadFullWindow
  nsDialogs::Show
  Call muiPageUnloadFullWindow
  !insertmacro DeleteQrCode
FunctionEnd

Function QrPageAnswered
  Pop $0
  GetDlgItem $0 $HWNDPARENT 1
  EnableWindow $0 1
FunctionEnd

Function QrPageLeave
  !insertmacro DeleteQrCode
FunctionEnd

Function FinishPageShow
  GetDlgItem $0 $HWNDPARENT 3
  EnableWindow $0 0
  ${If} $Keep == 1
    SendMessage $mui.FinishPage.Text ${WM_SETTEXT} 0 "STR:It is already running, with the settings that you had.$\r$\n$\r$\nTo connect more devices, open Connect to Plusboard in the Start menu."
  ${ElseIf} $Encrypt == 0
    SendMessage $mui.FinishPage.Text ${WM_SETTEXT} 0 "STR:It is already running. Now go on with the tutorial of the phone. When it asks, say that you saw no QR code."
  ${EndIf}
FunctionEnd

; The configuration and the certificates belong to the user, and are kept.
Section "Uninstall"
  !insertmacro StopPlusboard
  !insertmacro RemoveOldStartup
  ${DeleteProgramRules} "plusboard.exe"
  ${DeleteProgramRules} "plusboardw.exe"
  Delete "${SHORTCUT}"
  Delete "${CONNECT_SHORTCUT}"
  Delete "$INSTDIR\connect.exe"
  Delete "$INSTDIR\uninstall.exe"
  RMDir "$INSTDIR"
  DeleteRegKey HKCU "${UNINSTALL_KEY}"
SectionEnd
