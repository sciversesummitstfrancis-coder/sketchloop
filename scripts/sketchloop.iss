[Setup]
AppId=Sketchloop
AppName=Sketchloop
AppVersion={#AppVersion}
DefaultDirName={localappdata}\Programs\Sketchloop
DefaultGroupName=Sketchloop
PrivilegesRequired=lowest
ArchitecturesAllowed=x64compatible
ArchitecturesInstallIn64BitMode=x64compatible
OutputBaseFilename=sketchloop-windows-x64
WizardStyle=modern

[Files]
Source: "{#AppSource}\*"; DestDir: "{app}"; Flags: ignoreversion recursesubdirs createallsubdirs

[Icons]
Name: "{group}\Sketchloop"; Filename: "{app}\desktop-runtime\Sketchloop.exe"; WorkingDir: "{app}"

[Run]
Filename: "{app}\desktop-runtime\Sketchloop.exe"; Description: "Launch Sketchloop"; Flags: nowait postinstall skipifsilent
