import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Loader2, Plus, X, Folder, FilePlus } from 'lucide-react';
import { api } from '../services/api';
import { cn } from '../lib/utils';

export default function CreateProject() {
  const navigate = useNavigate();
  const [projectName, setProjectName] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  // Tree state
  const [tree, setTree] = useState([
    { id: '1', name: 'Docs', children: [] },
    { id: '2', name: 'Images', children: [] }
  ]);

  // Tree manipulation functions
  const addRootFolder = () => {
    setTree([...tree, { id: Math.random().toString(), name: 'NewFolder', children: [] }]);
  };

  const updateNodeName = (nodes, id, newName) => {
    return nodes.map(node => {
      if (node.id === id) {
        return { ...node, name: newName };
      }
      if (node.children.length > 0) {
        return { ...node, children: updateNodeName(node.children, id, newName) };
      }
      return node;
    });
  };

  const addChildNode = (nodes, parentId) => {
    return nodes.map(node => {
      if (node.id === parentId) {
        return { 
          ...node, 
          children: [...node.children, { id: Math.random().toString(), name: 'NewFolder', children: [] }] 
        };
      }
      if (node.children.length > 0) {
        return { ...node, children: addChildNode(node.children, parentId) };
      }
      return node;
    });
  };

  const removeNode = (nodes, id) => {
    return nodes.filter(node => node.id !== id).map(node => {
      if (node.children.length > 0) {
        return { ...node, children: removeNode(node.children, id) };
      }
      return node;
    });
  };

  // Convert tree to array of paths for the backend
  const flattenTree = (nodes, parentPath = '') => {
    let paths = [];
    nodes.forEach(node => {
      // Strip slashes from user input to prevent path breaking
      const safeName = node.name.replace(/\//g, '').trim();
      if (!safeName) return; // skip empty names
      
      const currentPath = parentPath ? `${parentPath}/${safeName}` : safeName;
      paths.push(currentPath);
      
      if (node.children.length > 0) {
        paths = paths.concat(flattenTree(node.children, currentPath));
      }
    });
    return paths;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!projectName.trim()) {
       setError("Project name is required.");
       return;
    }

    setIsLoading(true);
    setError(null);

    const subfolderArray = flattenTree(tree);

    try {
      const response = await api.createProject({ 
        projectName: projectName.trim(), 
        subfolders: subfolderArray.length > 0 ? subfolderArray : ['Docs', 'Images']
      });
      navigate(`/projects/${response.data.id}`);
    } catch (err) {
      setError(err.message || 'Failed to create project.');
      setIsLoading(false);
    }
  };

  const renderTree = (nodes, depth = 0) => {
    return nodes.map(node => (
      <div key={node.id} className="mt-1">
        <div className="flex items-center gap-1.5 group" style={{ marginLeft: `${depth * 1.5}rem` }}>
          <Folder className="w-4 h-4 text-primary shrink-0 opacity-80" />
          <input
            type="text"
            value={node.name}
            onChange={(e) => setTree(updateNodeName(tree, node.id, e.target.value))}
            className="border-b-2 border-transparent hover:border-slate-200 focus:border-primary focus:outline-none py-1 px-1 text-sm font-medium text-slate-700 bg-transparent transition-colors max-w-[150px]"
            placeholder="Folder name"
          />
          <div className="opacity-0 group-hover:opacity-100 transition-opacity flex items-center">
            <button type="button" onClick={() => setTree(addChildNode(tree, node.id))} className="text-slate-400 hover:text-primary transition-colors p-1 rounded hover:bg-blue-50" title="Add nested subfolder">
              <Plus className="w-3.5 h-3.5" />
            </button>
            <button type="button" onClick={() => setTree(removeNode(tree, node.id))} className="text-slate-400 hover:text-red-500 transition-colors p-1 rounded hover:bg-red-50" title="Remove folder">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
        {node.children.length > 0 && renderTree(node.children, depth + 1)}
      </div>
    ));
  };

  return (
    <div className="max-w-2xl mx-auto py-8">
      <div className="mb-8">
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">Create New Project</h2>
        <p className="text-sm text-slate-500 mt-1">Setup a new organizational workspace and dynamically build your folder structure.</p>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
         <form onSubmit={handleSubmit} className="p-8 space-y-8">
            
            {error && (
               <div className="p-3 bg-red-50 text-red-600 text-sm font-medium rounded-lg border border-red-100">
                  {error}
               </div>
            )}

            <div>
              <label htmlFor="projectName" className="block text-sm font-semibold text-slate-900 mb-2">
                Project Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                id="projectName"
                value={projectName}
                onChange={(e) => setProjectName(e.target.value)}
                placeholder="e.g. Project_A"
                className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all sm:text-sm shadow-sm"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-3">
                 <label className="block text-sm font-semibold text-slate-900">
                   Folder Hierarchy Builder
                 </label>
                 <button 
                   type="button" 
                   onClick={addRootFolder}
                   className="text-xs font-semibold text-primary bg-blue-50 hover:bg-blue-100 px-3 py-1.5 rounded-full transition-colors flex items-center gap-1"
                 >
                   <FilePlus className="w-3.5 h-3.5" /> Add Root Folder
                 </button>
              </div>
              
              <div className="bg-slate-50 border border-slate-200 rounded-lg p-5 min-h-[200px]">
                {tree.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-slate-400 mt-8">
                    <Folder className="w-8 h-8 mb-2 opacity-50" />
                    <p className="text-sm">No folders created yet.</p>
                  </div>
                ) : (
                  renderTree(tree)
                )}
              </div>
              <p className="text-xs text-slate-500 mt-2">These folders will be automatically created inside the project locally and in Google Drive.</p>
            </div>

            <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3 mt-8">
               <button
                  type="button"
                  onClick={() => navigate('/projects')}
                  className="px-4 py-2 text-sm font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors shadow-sm"
               >
                  Cancel
               </button>
               <button
                  type="submit"
                  disabled={isLoading || !projectName.trim()}
                  className={cn(
                    "px-6 py-2 text-sm font-semibold text-white bg-primary rounded-lg shadow-sm transition-all flex items-center justify-center min-w-[120px]",
                    (isLoading || !projectName.trim()) ? "opacity-70 cursor-not-allowed" : "hover:bg-blue-600 focus:ring-2 focus:ring-offset-2 focus:ring-primary"
                  )}
               >
                  {isLoading ? (
                    <>
                       <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                       Creating...
                    </>
                  ) : (
                    'Create Project'
                  )}
               </button>
            </div>
         </form>
      </div>
    </div>
  );
}
