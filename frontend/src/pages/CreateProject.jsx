import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Loader2, Plus, X } from 'lucide-react';
import { api } from '../services/api';
import { cn } from '../lib/utils';

export default function CreateProject() {
  const navigate = useNavigate();
  const [projectName, setProjectName] = useState('');
  const [subfolders, setSubfolders] = useState('Docs, Images');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!projectName.trim()) {
       setError("Project name is required.");
       return;
    }

    setIsLoading(true);
    setError(null);

    // Clean up subfolders string to array
    const subfolderArray = subfolders
      .split(',')
      .map(s => s.trim())
      .filter(s => s.length > 0);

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

  return (
    <div className="max-w-2xl mx-auto py-8">
      <div className="mb-8">
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">Create New Project</h2>
        <p className="text-sm text-slate-500 mt-1">Setup a new organizational workspace and trigger an n8n webhook.</p>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
         <form onSubmit={handleSubmit} className="p-8 space-y-6">
            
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
              <label htmlFor="subfolders" className="block text-sm font-semibold text-slate-900 mb-2">
                Custom Subfolders <span className="text-slate-400 font-normal">(Comma-separated)</span>
              </label>
              <input
                type="text"
                id="subfolders"
                value={subfolders}
                onChange={(e) => setSubfolders(e.target.value)}
                placeholder="Docs, Images, Assets"
                className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all sm:text-sm shadow-sm"
              />
              <p className="text-xs text-slate-500 mt-2">These folders will be automatically created inside the project.</p>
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
