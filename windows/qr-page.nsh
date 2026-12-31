; The page that shows the QR code for a phone. The installer and connect.nsi use
; it. The code holds the private key of the phone, so its image is a temporary
; file, which is deleted when the page closes.
;
; Before including it, define PLUSBOARD_EXE.

Var QrImage
Var QrHandle
Var QrHeight

; The largest code that fits. Leaves "" in $QrImage, and why in $1, if it fails.
!macro MakeQrCode
  InitPluginsDir
  StrCpy $QrImage "$PLUGINSDIR\qr.bmp"
  Delete $QrImage
  nsExec::ExecToStack '"${PLUSBOARD_EXE}" pair --size $QrHeight --bitmap "$QrImage"'
  Pop $0
  Pop $1
  ${If} $0 != 0
    StrCpy $QrImage ""
  ${EndIf}
!macroend

!macro DeleteQrCode
  ${If} $QrHandle != ""
    ${NSD_FreeImage} $QrHandle
    StrCpy $QrHandle ""
  ${EndIf}
  Delete "$PLUGINSDIR\qr.bmp"
!macroend

; A white page as large as the welcome page. Leaves its height in $QrHeight, and
; how far to the right the text starts, in pixels, in $R3.
!macro CreateQrPage
  nsDialogs::Create 1044
  Pop $R4
  SetCtlColors $R4 "" "FFFFFF"
  System::Call "*(i, i, i, i) p .r0"
  System::Call "user32::GetClientRect(p $R4, p r0)"
  System::Call "*$0(i, i, i .r1, i .r2)"
  System::Free $0
  StrCpy $QrHeight $2
  IntOp $R5 $1 - $2
  IntOp $R5 $R5 - 24
  IntOp $R3 $2 + 14
  IntOp $QrHeight $QrHeight - 8
!macroend

!macro ShowQrImage
  ${NSD_CreateBitmap} 8 4 $QrHeight $QrHeight ""
  Pop $0
  SetCtlColors $0 "" "FFFFFF"
  ${NSD_SetImage} $0 $QrImage $QrHandle
!macroend

; Text at the right of the code. Y and HEIGHT are in dialog units.
!macro QrPageText Y HEIGHT TEXT
  ${NSD_CreateLabel} $R3 ${Y} $R5 ${HEIGHT} "${TEXT}"
  Pop $0
  SetCtlColors $0 "" "FFFFFF"
!macroend
