import { LogOut, Download } from "lucide-react"

interface HeaderProps {
  repoName: string
  onChangeRepository: () => void
  onLogout: () => void
  file: any
}

// Header component
function Header({ repoName, onChangeRepository, onLogout, file }: HeaderProps) {
  // Export labels as json
  const handleExport = () => {
    const URL = import.meta.env.VITE_URL
    const url = URL + "/api/labels/file/" + file.id + "/export"
    
    // Temp link to download file
    const link = document.createElement('a')
    link.href = url
    link.download = ""

    // add link to body, when user clicked, delete the link 
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  return (
    <>
      {/* Header container */}
      <header className="app-header">
        <div className="header-left">
          <h2>{repoName}</h2>
        </div>
        <div className="header-right">
          {/* Change repository button */}
          <button onClick={onChangeRepository}>Change Repository</button>
          {/* Logout button */}
          <button onClick={onLogout}><LogOut size={16} /></button>
          <button onClick={handleExport}><Download size={16} /></button>
        </div>
      </header>
    </>
  )
}
export default Header