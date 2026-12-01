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
Name: "{group}\Sketchloop"; Filename: "{app}\Start-Sketchloop.cmd"; WorkingDir: "{app}"
