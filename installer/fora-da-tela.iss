; Instalador do Fora da Tela (Inno Setup 6). Compile com: npm run instalador
; Instala só para o usuário atual (sem administrador) em %LOCALAPPDATA%\Programs\Fora da Tela.
; O save fica em %APPDATA%\Fora da Tela e NÃO é apagado na desinstalação.

#define AppName "Fora da Tela"
#define AppVersion "0.1.0"
#define AppExe "Fora da Tela.exe"
#define Fonte "..\release\0.1.0\Fora da Tela-win32-x64"

[Setup]
AppId={{6B7E2C1A-4F3D-4E8B-9A51-F0DA7E1A0001}
AppName={#AppName}
AppVersion={#AppVersion}
AppPublisher=Charlo
DefaultDirName={autopf}\{#AppName}
DefaultGroupName={#AppName}
DisableProgramGroupPage=yes
PrivilegesRequired=lowest
PrivilegesRequiredOverridesAllowed=dialog
ArchitecturesAllowed=x64compatible
ArchitecturesInstallIn64BitMode=x64compatible
OutputDir=..\release
OutputBaseFilename=Fora-da-Tela-Setup-{#AppVersion}
SetupIconFile=..\build\icone.ico
UninstallDisplayIcon={app}\{#AppExe}
Compression=lzma2/max
SolidCompression=yes
WizardStyle=modern
CloseApplications=yes

[Languages]
Name: "brazilianportuguese"; MessagesFile: "compiler:Languages\BrazilianPortuguese.isl"

[Tasks]
Name: "desktopicon"; Description: "{cm:CreateDesktopIcon}"; Flags: unchecked

[Files]
Source: "{#Fonte}\*"; DestDir: "{app}"; Flags: ignoreversion recursesubdirs createallsubdirs

[Icons]
Name: "{autoprograms}\{#AppName}"; Filename: "{app}\{#AppExe}"
Name: "{autodesktop}\{#AppName}"; Filename: "{app}\{#AppExe}"; Tasks: desktopicon

[Run]
Filename: "{app}\{#AppExe}"; Description: "{cm:LaunchProgram,{#AppName}}"; Flags: nowait postinstall skipifsilent
