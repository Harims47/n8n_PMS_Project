import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Folder, Calendar, ArrowRight, Loader2, FileUp } from 'lucide-react';
import { api } from '../services/api';

export default function Dashboard() {
  const [projects, setProjects] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const response = await api.getProjects();
        // sort by newest first
        const sorted = response.data.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        setProjects(sorted);
      } catch (err) {
        setError(err.message || 'Failed to fetch projects');
      } finally {
        setIsLoading(false);
      }
    };
    fetchProjects();
  }, []);

  if (isLoading) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">Projects Dashboard</h2>
          <p className="text-sm text-slate-500 mt-1">Manage all your projects and folders.</p>
        </div>
        <Link 
          to="/create" 
          className="inline-flex items-center justify-center rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white shadow-sm hover:focus:bg-blue-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary transition-colors"
        >
          New Project
        </Link>
      </div>

      {error ? (
        <div className="rounded-lg bg-red-50 p-4 border border-red-100 text-sm text-red-600">
           {error}
        </div>
      ) : projects.length === 0 ? (
        <div className="col-span-3 text-center py-16 text-slate-500 bg-white rounded-xl border border-dashed border-slate-300">
            <Folder className="mx-auto h-12 w-12 text-slate-300 mb-4" />
            <h3 className="text-sm font-semibold text-slate-900">No projects found</h3>
            <p className="mt-1 text-sm text-slate-500">Get started by creating a new project.</p>
            <div className="mt-6">
              <Link
                to="/create"
                className="inline-flex items-center rounded-lg bg-primary px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary transition-colors"
              >
                Create Project
              </Link>
            </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
           {projects.map((project) => (
             <div key={project.id} className="bg-white border text-left border-slate-200 rounded-xl p-5 shadow-sm hover:shadow-md transition-shadow group flex flex-col justify-between">
                <div>
                   <div className="flex items-center justify-between mb-4">
                      <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center">
                         <Folder className="w-5 h-5 text-blue-600" />
                      </div>
                   </div>
                   <h3 className="font-semibold text-slate-900 text-lg mb-1 truncate">{project.name}</h3>
                   <div className="flex items-center gap-1.5 text-xs text-slate-500 font-medium">
                      <Calendar className="w-3.5 h-3.5" />
                      {new Date(project.created_at).toLocaleDateString()}
                   </div>
                   <div className="mt-4 flex flex-wrap gap-1.5">
                      {project.subfolders?.slice(0, 3).map(sf => (
                          <span key={sf.id} className="px-2 py-0.5 bg-slate-100 text-slate-600 text-xs font-semibold rounded-md border border-slate-200">
                              {sf.name}
                          </span>
                      ))}
                      {project.subfolders?.length > 3 && (
                          <span className="px-2 py-0.5 bg-slate-100 text-slate-600 text-xs font-semibold rounded-md border border-slate-200">
                              +{project.subfolders.length - 3}
                          </span>
                      )}
                   </div>
                </div>
                
                <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
                    <Link to={`/projects/${project.id}?upload=true`} className="text-slate-500 hover:text-primary transition-colors p-1.5 rounded-md hover:bg-blue-50">
                       <FileUp className="w-4 h-4" />
                       <span className="sr-only">Upload File</span>
                    </Link>
                    <Link to={`/projects/${project.id}`} className="text-sm font-semibold text-primary hover:text-blue-700 flex items-center gap-1">
                        View Project <ArrowRight className="w-4 h-4" />
                    </Link>
                </div>
             </div>
           ))}
        </div>
      )}
    </div>
  );
}
