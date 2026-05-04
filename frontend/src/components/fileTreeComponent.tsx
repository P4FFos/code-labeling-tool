import { useState } from 'react'
import { FolderClosed, FolderOpen } from 'lucide-react'

type FileItem = {
  id: string;
  filename: string;
  path: string;
};

type FileTree = {
  [key: string]: FileTree | FileItem;
};

// Builds file tree by converting the files into a json object as follows:
// file.path = path/to/file.py ->
// {
//     path: {
//         to: {
//             "file.py": { file }
//         }
//     }
// }
function buildFileTree(files: FileItem[]) {
  const root : FileTree = {};

  files.forEach((file) => {
    const parts = file.path.split("/");
    let currentNode : FileTree = root;

    parts.forEach((nextPart, index) => {
      const isFile = index === parts.length - 1;

      if (!currentNode[nextPart]) {
        if(isFile){
            currentNode[nextPart] = { __file: file }
        } else {
            currentNode[nextPart] = {}
        }
      }
      if(!isFile){
        currentNode = currentNode[nextPart] as FileTree;
      }
    });
  });

  return root;
}


// TreeComponent

type folderProps = {
    name: string;
    folder: FileTree;
    loadFile: (fileId: string) => void;
    selectedFile?: FileItem;
}

function FolderNode ({ name, folder, loadFile, selectedFile } : folderProps){
    const [isOpen, setIsOpen] = useState(true)

    return (
        <li 
            key={name}
          >
            <div onClick={() => {setIsOpen(!isOpen)}}>
              {/* 📁 */}
              {isOpen
                ? <FolderOpen size={13}/>
                : <FolderClosed size={13}/>}
                 <span className='folderName'>{name}</span>
            </div>

            {isOpen && <FileTreeComponent
              tree={folder}
              loadFile={loadFile}
              selectedFile={selectedFile}
            />}
          </li>
    )
}

type fileTreeProps = {
  tree: FileTree;
  loadFile: (fileId: string) => void;
  selectedFile?: FileItem;
};

function FileTreeComponent({ tree, loadFile, selectedFile} : fileTreeProps) {
  return (
    <ul className="fileTree">
      {Object.entries(tree).map(([name, value]) => {
        function isFileNode(value: FileTree | FileItem): value is { __file: FileItem } {
            return "__file" in value;
        }

        if (isFileNode(value)) {  
          const file = value['__file']  
          
          return (
            <li
              key={file.id}
              onClick={() => loadFile(file.id)}
              className={selectedFile?.id === file.id ? "active" : ""}
            >
              {name}
            </li>
          );
        }

        const folder = value as FileTree;
        return (
          <FolderNode
            name={name}
            folder={folder}
            loadFile={loadFile}
            selectedFile={selectedFile}
          />
        );
      })}
    </ul>
  );
}
export { buildFileTree }
export default FileTreeComponent;