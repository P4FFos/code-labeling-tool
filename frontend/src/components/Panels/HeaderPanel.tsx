import {
  LogOut,
  Download,
  PanelLeftOpen,
  PanelLeftClose,
  PanelRightOpen,
  PanelRightClose,
  GitBranch,
} from "lucide-react";

interface HeaderProps {
  repoName: string
  onChangeRepository: () => void
  onLogout: () => void
  file: any
  showFileExplorer: boolean
  setShowFileExplorer: (show: boolean) => void
  showLabelPanel: boolean
  setShowLabelPanel: (show: boolean) => void
  closeLabelPanel: () => void
}

// Header component
function Header({
  repoName,
  onChangeRepository,
  onLogout,
  file,
  showFileExplorer,
  setShowFileExplorer,
  showLabelPanel,
  setShowLabelPanel,
  closeLabelPanel,
}: HeaderProps) {

  // Export labels as json
  const handleExport = () => {
    const URL = import.meta.env.VITE_URL
    const url = URL + "/api/labels/file/" + file.id + "/export"
    // Temp link to download file
    const link = document.createElement("a")
    link.href = url
    link.download = ""
    // add link to body, when user clicked, delete the link
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  };

  return (
    <>
      {/* Header container */}

      <header className="app-header">
        <div className="header-left">
          <h2>{repoName}</h2>
        </div>

        <div className="header-right">
          <div className="panel-toggle-group">
            <button
              className={`panel-toggle-btn ${showFileExplorer ? "active" : ""}`}
              onClick={() =>
                showFileExplorer
                  ? setShowFileExplorer(false)
                  : setShowFileExplorer(true)
              }
              title={
                showFileExplorer ? "Hide File Explorer" : "Show File Explorer"
              }
            >
              {showFileExplorer ? (
                <PanelLeftClose size={22} />
              ) : (
                <PanelLeftOpen size={22} />
              )}
            </button>

            <button
              className={`panel-toggle-btn ${showLabelPanel ? "active" : ""}`}
              onClick={() =>
                showLabelPanel ? closeLabelPanel() : setShowLabelPanel(true)
              }
              title={showLabelPanel ? "Hide Label Panel" : "Show Label Panel"}
            >
              {showLabelPanel ? (
                <PanelRightClose size={22} />
              ) : (
                <PanelRightOpen size={22} />
              )}
            </button>
          </div>
          <button onClick={handleExport}>
            <Download size={16} /> Export
          </button>
          {/* Change repository button */}

          <button onClick={onChangeRepository}>
            <GitBranch size={16} /> Change Repository
          </button>

          {/* Logout button */}

          <button onClick={onLogout}>
            <LogOut size={16} /> Log out
          </button>

          
        </div>
      </header>
    </>
  );
}
export default Header