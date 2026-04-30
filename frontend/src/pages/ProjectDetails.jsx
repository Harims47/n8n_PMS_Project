import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Folder, Loader2, ArrowLeft, FileText, ChevronRight } from 'lucide-react';
import { api } from '../services/api';
import { cn } from '../lib/utils';
import FileUpload from '../components/FileUpload';

export default function ProjectDetails() {
  const { id } = useParams();
  const [project, setProject] = useState(null);
  const [files, setFiles] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeFolderId, setActiveFolderId] = useState('');

  const fetchData = async () => {
    try {
      const [projectRes, filesRes] = await Promise.all([
        api.getProject(id),
        api.getProjectFiles(id)
      ]);
      setProject(projectRes.data);
      setFiles(filesRes.data);
      if (projectRes.data?.subfolders?.length > 0 && !activeFolderId) {
        setActiveFolderId(projectRes.data.subfolders[0].id);
      }
    } catch (err) {
      setError(err.message || 'Failed to fetch details');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [id]);

  if (isLoading) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="rounded-lg bg-red-50 p-4 border border-red-100 text-sm text-red-600">
         {error || "Project not found"}
      </div>
    );
  }

  // Filter files by the current active folder
  const currentSubfolder = project.subfolders.find(sf => sf.id === activeFolderId);
  const currentFiles = files.filter(f => currentSubfolder && f.subfolder_id === currentSubfolder.id);

  // Build hierarchical folder list for UI
  const getHierarchicalFolders = () => {
    if (!project || !project.subfolders) return [];
    
    const folderMap = new Map(project.subfolders.map(f => [f.id, { ...f, children: [] }]));
    const roots = [];

    folderMap.forEach(f => {
      if (f.parent_id) {
        const parent = folderMap.get(f.parent_id);
        if (parent) {
          parent.children.push(f);
        } else {
          roots.push(f); // fallback
        }
      } else {
        roots.push(f);
      }
    });

    const flatten = (nodes, depth) => {
      let result = [];
      // Sort alphabetically
      nodes.sort((a, b) => a.name.localeCompare(b.name)).forEach(node => {
        node.depth = depth;
        result.push(node);
        if (node.children.length > 0) {
          result = result.concat(flatten(node.children, depth + 1));
        }
      });
      return result;
    };

    return flatten(roots, 0);
  };

  const displayFolders = getHierarchicalFolders();

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-col gap-4 items-start md:flex-row md:items-center md:justify-between">
        <div>
          <div className="flex items-center gap-2 text-sm text-slate-500 mb-2 font-medium">
             <Link to="/projects" className="hover:text-primary transition-colors flex items-center gap-1">
               <ArrowLeft className="w-4 h-4" />
               Projects
             </Link>
             <ChevronRight className="w-4 h-4" />
             <span className="text-slate-900">{project.name}</span>
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">{project.name}</h2>
          <p className="text-sm text-slate-500 mt-1">Created on {new Date(project.created_at).toLocaleDateString()}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {/* Subfolders Sidebar */}
          <div className="md:col-span-1 space-y-2">
             <h3 className="font-semibold text-sm text-slate-900 uppercase tracking-wider mb-4 px-2">Subfolders</h3>
             <nav className="space-y-1">
                {displayFolders.map(folder => (
                  <div key={folder.id} style={{ marginLeft: `${folder.depth * 1.5}rem` }} className="relative">
                    {/* Visual tree lines for depth > 0 */}
                    {folder.depth > 0 && (
                      <div className="absolute -left-3 top-1/2 w-3 border-t-2 border-slate-200 -translate-y-1/2"></div>
                    )}
                    {folder.depth > 0 && (
                      <div className="absolute -left-3 bottom-1/2 top-[-1.5rem] border-l-2 border-slate-200"></div>
                    )}
                    <button
                      onClick={() => setActiveFolderId(folder.id)}
                      className={cn(
                        "w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-lg transition-colors relative z-10",
                        activeFolderId === folder.id 
                          ? "bg-primary text-white shadow-sm" 
                          : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                      )}
                    >
                      <Folder className={cn("w-4 h-4 shrink-0", activeFolderId === folder.id ? "text-white" : "text-slate-400")} />
                      <span className="truncate text-left">{folder.name}</span>
                    </button>
                  </div>
                ))}
             </nav>
          </div>

          {/* Main Content Area */}
          <div className="md:col-span-3 space-y-6">
              
              <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                 <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between">
                    <h3 className="text-lg font-semibold text-slate-900 flex items-center gap-2">
                       <Folder className="w-5 h-5 text-primary" />
                       {currentSubfolder?.name}
                    </h3>
                    <span className="text-sm font-medium text-slate-500 bg-slate-100 px-2.5 py-0.5 rounded-full">
                       {currentFiles.length} files
                    </span>
                 </div>
                 
                 <div className="p-6">
                    <div className="mb-8">
                       <FileUpload 
                         project={project} 
                         subfolderId={activeFolderId}
                         subfolderName={currentSubfolder?.name}
                         onUploadSuccess={fetchData} 
                       />
                    </div>

                    <h4 className="text-sm font-semibold text-slate-900 mb-4 px-1">Uploaded Files</h4>
                    {currentFiles.length === 0 ? (
                      <div className="text-center py-12 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                         <FileText className="w-8 h-8 text-slate-300 mx-auto mb-3" />
                         <p className="text-sm text-slate-500 font-medium">No files uploaded to this folder yet.</p>
                      </div>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-slate-200">
                          <thead className="bg-slate-50">
                            <tr>
                              <th scope="col" className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider rounded-tl-lg">File Name</th>
                              <th scope="col" className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Size</th>
                              <th scope="col" className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider rounded-tr-lg">Upload Date</th>
                            </tr>
                          </thead>
                          <tbody className="bg-white divide-y divide-slate-100">
                            {currentFiles.map((file) => (
                              <tr key={file.id} className="hover:bg-slate-50 transition-colors">
                                <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-slate-900 flex items-center gap-3">
                                   <div className="w-8 h-8 rounded bg-blue-50 flex items-center justify-center text-primary">
                                     <FileText className="w-4 h-4" />
                                   </div>
                                   {file.file_name}
                                </td>
                                <td className="px-4 py-3 whitespace-nowrap text-sm text-slate-500">
                                   -
                                </td>
                                <td className="px-4 py-3 whitespace-nowrap text-sm text-slate-500">
                                   {new Date(file.created_at).toLocaleString()}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                 </div>
              </div>

          </div>
      </div>
    </div>
  );
}
