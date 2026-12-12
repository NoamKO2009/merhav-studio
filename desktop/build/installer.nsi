; מרחב סטודיו – התקנה ל-Windows (למשתמש הנוכחי, בלי הרשאות מנהל)
; נבנה מ-dist/win-unpacked על ידי make-installer.js
Unicode true
ManifestDPIAware true
!include "MUI2.nsh"

!ifndef VERSION
  !define VERSION "1.0.0"
!endif
!define APPNAME "מרחב סטודיו"
!define EXENAME "Merhav Studio.exe"
!define REGKEY "Software\Microsoft\Windows\CurrentVersion\Uninstall\MerhavStudio"

Name "${APPNAME}"
Caption "התקנת ${APPNAME}"
OutFile "..\dist\MerhavStudio-Setup-${VERSION}.exe"
InstallDir "$LOCALAPPDATA\Programs\Merhav Studio"
RequestExecutionLevel user
SetCompressor /SOLID lzma
BrandingText "מרחב סטודיו ${VERSION}"

VIProductVersion "${VERSION}.0"
VIAddVersionKey /LANG=1037 "ProductName" "Merhav Studio"
VIAddVersionKey /LANG=1037 "FileDescription" "Merhav Studio Setup"
VIAddVersionKey /LANG=1037 "FileVersion" "${VERSION}"
VIAddVersionKey /LANG=1037 "ProductVersion" "${VERSION}"
VIAddVersionKey /LANG=1037 "CompanyName" "Merhav Studio"
VIAddVersionKey /LANG=1037 "LegalCopyright" "Merhav Studio"

!define MUI_ICON "icon.ico"
!define MUI_UNICON "icon.ico"
!define MUI_ABORTWARNING
!define MUI_WELCOMEPAGE_TITLE "ברוכים הבאים ל${APPNAME}"
!define MUI_WELCOMEPAGE_TEXT "תכנון מטבחים בתלת־ממד למעצבים.$\r$\n$\r$\nהעבודות של כל מעצב יישמרו בתיקייה:$\r$\nמסמכים › מרחב סטודיו › מעצבים$\r$\n$\r$\nלחצו הבא כדי להתקין."
!define MUI_FINISHPAGE_RUN "$INSTDIR\${EXENAME}"
!define MUI_FINISHPAGE_RUN_TEXT "לפתוח את מרחב סטודיו עכשיו"
!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "Hebrew"

Function CloseApp
  ; סוגרים גרסה פתוחה כדי שאפשר יהיה להחליף קבצים (העבודות כבר שמורות בתיקיית המסמכים)
  nsExec::Exec 'taskkill /IM "${EXENAME}"'
  Pop $0
  Sleep 1500
  nsExec::Exec 'taskkill /F /IM "${EXENAME}"'
  Pop $0
FunctionEnd

Section "install"
  Call CloseApp
  SetOutPath "$INSTDIR"
  RMDir /r "$INSTDIR\resources"
  RMDir /r "$INSTDIR\locales"
  File /r "..\dist\win-unpacked\*"
  File "/oname=icon.ico" "icon.ico"
  WriteUninstaller "$INSTDIR\Uninstall.exe"
  CreateShortCut "$DESKTOP\${APPNAME}.lnk" "$INSTDIR\${EXENAME}" "" "$INSTDIR\icon.ico" 0
  CreateShortCut "$SMPROGRAMS\${APPNAME}.lnk" "$INSTDIR\${EXENAME}" "" "$INSTDIR\icon.ico" 0
  WriteRegStr HKCU "${REGKEY}" "DisplayName" "${APPNAME}"
  WriteRegStr HKCU "${REGKEY}" "DisplayVersion" "${VERSION}"
  WriteRegStr HKCU "${REGKEY}" "Publisher" "Merhav Studio"
  WriteRegStr HKCU "${REGKEY}" "DisplayIcon" "$INSTDIR\icon.ico"
  WriteRegStr HKCU "${REGKEY}" "InstallLocation" "$INSTDIR"
  WriteRegStr HKCU "${REGKEY}" "UninstallString" '"$INSTDIR\Uninstall.exe"'
  WriteRegDWORD HKCU "${REGKEY}" "NoModify" 1
  WriteRegDWORD HKCU "${REGKEY}" "NoRepair" 1
SectionEnd

Section "Uninstall"
  Call un.CloseApp
  Delete "$DESKTOP\${APPNAME}.lnk"
  Delete "$SMPROGRAMS\${APPNAME}.lnk"
  ; מוחקים רק את קבצי התוכנה. העבודות בתיקיית המסמכים נשארות.
  RMDir /r "$INSTDIR"
  DeleteRegKey HKCU "${REGKEY}"
SectionEnd

Function un.CloseApp
  nsExec::Exec 'taskkill /IM "${EXENAME}"'
  Pop $0
  Sleep 1500
  nsExec::Exec 'taskkill /F /IM "${EXENAME}"'
  Pop $0
FunctionEnd
