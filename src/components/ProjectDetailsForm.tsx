import React from 'react';
import { ProjectDetails } from '../types';
import { User, Layers, Calendar, Sparkles } from 'lucide-react';

interface ProjectDetailsFormProps {
  details: ProjectDetails;
  onChange: (details: ProjectDetails) => void;
}

export const ProjectDetailsForm: React.FC<ProjectDetailsFormProps> = ({
  details,
  onChange,
}) => {
  const handleChange = (field: keyof ProjectDetails, value: string) => {
    onChange({
      ...details,
      [field]: value,
    });
  };

  return (
    <div className="relative rounded-xl border border-cyan-500/20 bg-[#050b18]/90 p-5 sm:p-6 shadow-2xl backdrop-blur-md overflow-hidden">
      {/* Subtle corner accent lights */}
      <div className="absolute top-0 right-0 w-24 h-24 bg-cyan-500/5 rounded-full blur-xl pointer-events-none" />
      <div className="absolute -top-10 -left-10 w-28 h-28 bg-blue-600/10 rounded-full blur-2xl pointer-events-none" />

      {/* Header bar */}
      <div className="flex items-center justify-between border-b border-cyan-500/15 pb-4 mb-5">
        <div className="flex items-center gap-2.5">
          <div className="w-2 h-2 bg-cyan-400 rounded-sm rotate-45 shadow-[0_0_8px_#22d3ee]" />
          <h2 className="font-tech text-lg sm:text-xl font-bold uppercase tracking-[0.2em] text-white">
            PROJECT DETAILS
          </h2>
        </div>
        <div className="flex items-center gap-1.5 text-[10px] font-code text-cyan-400/80 uppercase tracking-widest bg-cyan-950/30 border border-cyan-500/25 px-2.5 py-1 rounded">
          <Sparkles className="w-3 h-3 text-cyan-400" />
          <span>CONFIG SECURE</span>
        </div>
      </div>

      {/* Grid of Inputs */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
        {/* Client Name */}
        <div className="space-y-1.5">
          <label className="flex items-center gap-1.5 font-tech text-xs uppercase tracking-widest text-slate-300 font-semibold">
            <User className="w-3.5 h-3.5 text-cyan-400" />
            CLIENT NAME
          </label>
          <div className="relative">
            <input
              id="client-name-input"
              type="text"
              value={details.clientName}
              onChange={(e) => handleChange('clientName', e.target.value)}
              placeholder="e.g. CYBERDYNAMICS CORP"
              className="w-full bg-[#02050f] border border-cyan-500/25 focus:border-cyan-400 rounded-lg px-3.5 py-2.5 text-sm font-sans text-slate-100 placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 transition-all"
            />
          </div>
        </div>

        {/* Project Name */}
        <div className="space-y-1.5">
          <label className="flex items-center gap-1.5 font-tech text-xs uppercase tracking-widest text-slate-300 font-semibold">
            <Layers className="w-3.5 h-3.5 text-blue-400" />
            PROJECT NAME
          </label>
          <div className="relative">
            <input
              id="project-name-input"
              type="text"
              value={details.projectName}
              onChange={(e) => handleChange('projectName', e.target.value)}
              placeholder="e.g. AUTONOMOUS CORE ENGINE"
              className="w-full bg-[#02050f] border border-cyan-500/25 focus:border-cyan-400 rounded-lg px-3.5 py-2.5 text-sm font-sans text-slate-100 placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 transition-all"
            />
          </div>
        </div>

        {/* Date Picker */}
        <div className="space-y-1.5">
          <label className="flex items-center gap-1.5 font-tech text-xs uppercase tracking-widest text-slate-300 font-semibold">
            <Calendar className="w-3.5 h-3.5 text-cyan-400" />
            DATE
          </label>
          <div className="relative">
            <input
              id="project-date-input"
              type="date"
              value={details.date}
              onChange={(e) => handleChange('date', e.target.value)}
              className="w-full bg-[#02050f] border border-cyan-500/25 focus:border-cyan-400 rounded-lg px-3.5 py-2.5 text-sm font-code text-slate-100 placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 transition-all scheme-dark"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
