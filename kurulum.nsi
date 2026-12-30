Unicode true
!include "MUI2.nsh"
!include "x64.nsh"
!define AD "Begonya Eczanesi"
!define DIZIN "$LOCALAPPDATA\Programs\Begonya Eczanesi"
!define REG "Software\Microsoft\Windows\CurrentVersion\Uninstall\BegonyaEczanesi"
Name "${AD}"
OutFile "dist\Begonya-Eczanesi-Kurulum.exe"
InstallDir "${DIZIN}"
RequestExecutionLevel user
SetCompressor /SOLID lzma
SetCompressorDictSize 32
VIProductVersion "1.18.0.0"
VIAddVersionKey "ProductName" "${AD}"
VIAddVersionKey "FileDescription" "${AD} Kurulumu"
VIAddVersionKey "FileVersion" "1.18.0"
VIAddVersionKey "LegalCopyright" "${AD}"
!define MUI_ICON "icon.ico"
!define MUI_UNICON "icon.ico"
!define MUI_FINISHPAGE_RUN "${DIZIN}\Begonya Eczanesi.exe"
!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "Turkish"
Function .onInit
  ${IfNot} ${RunningX64}
    MessageBox MB_ICONSTOP "Bu program 64 bit Windows gerektirir." /SD IDOK
    Abort
  ${EndIf}
FunctionEnd
Section
  SetShellVarContext current
  nsExec::Exec 'taskkill /F /IM "Begonya Eczanesi.exe"'
  Pop $0
  Sleep 800
  SetOutPath "${DIZIN}"
  File /r "dist\win-unpacked\*.*"
  WriteUninstaller "${DIZIN}\Kaldir.exe"
  CreateShortcut "$DESKTOP\${AD}.lnk" "${DIZIN}\Begonya Eczanesi.exe"
  CreateShortcut "$SMPROGRAMS\${AD}.lnk" "${DIZIN}\Begonya Eczanesi.exe"
  WriteRegStr HKCU "${REG}" "DisplayName" "${AD}"
  WriteRegStr HKCU "${REG}" "DisplayVersion" "1.18.0"
  WriteRegStr HKCU "${REG}" "Publisher" "${AD}"
  WriteRegStr HKCU "${REG}" "DisplayIcon" "${DIZIN}\Begonya Eczanesi.exe"
  WriteRegStr HKCU "${REG}" "UninstallString" '"${DIZIN}\Kaldir.exe"'
  WriteRegDWORD HKCU "${REG}" "NoModify" 1
  WriteRegDWORD HKCU "${REG}" "NoRepair" 1
SectionEnd
; Kullanıcının listesi ve ayarları (%APPDATA%) bilerek silinmez.
Section "Uninstall"
  SetShellVarContext current
  nsExec::Exec 'taskkill /F /IM "Begonya Eczanesi.exe"'
  Pop $0
  Sleep 800
  Delete "$DESKTOP\${AD}.lnk"
  Delete "$SMPROGRAMS\${AD}.lnk"
  RMDir /r "${DIZIN}"
  DeleteRegKey HKCU "${REG}"
SectionEnd
