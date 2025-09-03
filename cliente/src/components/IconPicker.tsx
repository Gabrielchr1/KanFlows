// src/components/IconPicker.tsx
import * as Popover from '@radix-ui/react-popover';

// 1. Importando todos os ícones necessários
import {
  Briefcase, Star, Shield, Users, Workflow, Factory, Lightbulb, Heart, Flag, Settings,
  ClipboardList, GanttChartSquare, Target, Trophy, Rocket, Building, Home, CheckCircle2,
  Calendar, CalendarCheck, CalendarClock, CalendarDays,
  BarChart3, BarChart4, PieChart, LineChart, Presentation,
  Clipboard, ClipboardCheck, ClipboardSignature, ClipboardType, ClipboardX,
  FileSpreadsheet, FileBarChart, FilePieChart, FileText, FileCheck, FileSignature,
  FolderKanban, FolderOpen, FolderTree,
  Network, Globe, Handshake, Laptop, Monitor, Server, Database,
  Wallet, DollarSign, Coins, Banknote,
  ChartNoAxesCombined, ChartNoAxesColumn, ChartScatter, ChartColumn, ChartLine, ChartPie,
  Kanban, BookOpen, GraduationCap, Award, Scale,
  AlarmClockCheck, AlarmClock, Bell, BellDot, Megaphone,
  MessageSquare, MessagesSquare, MessageCircle,
} from 'lucide-react';

// 2. Lista expandida de ícones
const icons = [
  { name: 'Briefcase', component: Briefcase }, { name: 'Users', component: Users },
  { name: 'Workflow', component: Workflow }, { name: 'Factory', component: Factory },
  { name: 'ClipboardList', component: ClipboardList }, { name: 'GanttChartSquare', component: GanttChartSquare },
  { name: 'Target', component: Target }, { name: 'Trophy', component: Trophy },
  { name: 'Rocket', component: Rocket }, { name: 'Building', component: Building },
  { name: 'Home', component: Home }, { name: 'CheckCircle2', component: CheckCircle2 },
  { name: 'Star', component: Star }, { name: 'Shield', component: Shield },
  { name: 'Lightbulb', component: Lightbulb }, { name: 'Heart', component: Heart },
  { name: 'Flag', component: Flag }, { name: 'Settings', component: Settings },

  // +50 ícones corporativos
  { name: 'Calendar', component: Calendar },
  { name: 'CalendarCheck', component: CalendarCheck },
  { name: 'CalendarClock', component: CalendarClock },
  { name: 'CalendarDays', component: CalendarDays },
  { name: 'BarChart3', component: BarChart3 },
  { name: 'BarChart4', component: BarChart4 },
  { name: 'PieChart', component: PieChart },
  { name: 'LineChart', component: LineChart },
  { name: 'Presentation', component: Presentation },
  { name: 'Clipboard', component: Clipboard },
  { name: 'ClipboardCheck', component: ClipboardCheck },
  { name: 'ClipboardSignature', component: ClipboardSignature },
  { name: 'ClipboardType', component: ClipboardType },
  { name: 'ClipboardX', component: ClipboardX },
  { name: 'FileSpreadsheet', component: FileSpreadsheet },
  { name: 'FileBarChart', component: FileBarChart },
  { name: 'FilePieChart', component: FilePieChart },
  { name: 'FileText', component: FileText },
  { name: 'FileCheck', component: FileCheck },
  { name: 'FileSignature', component: FileSignature },
  { name: 'FolderKanban', component: FolderKanban },
  { name: 'FolderOpen', component: FolderOpen },
  { name: 'FolderTree', component: FolderTree },
  { name: 'Network', component: Network },
  { name: 'Globe', component: Globe },
  { name: 'Handshake', component: Handshake },
  { name: 'Laptop', component: Laptop },
  { name: 'Monitor', component: Monitor },
  { name: 'Server', component: Server },
  { name: 'Database', component: Database },
  { name: 'Wallet', component: Wallet },
  { name: 'DollarSign', component: DollarSign },
  { name: 'Coins', component: Coins },
  { name: 'Banknote', component: Banknote },
  { name: 'ChartNoAxesCombined', component: ChartNoAxesCombined },
  { name: 'ChartNoAxesColumn', component: ChartNoAxesColumn },
  { name: 'ChartScatter', component: ChartScatter },
  { name: 'ChartColumn', component: ChartColumn },
  { name: 'ChartLine', component: ChartLine },
  { name: 'ChartPie', component: ChartPie },
  { name: 'Kanban', component: Kanban },
  { name: 'BookOpen', component: BookOpen },
  { name: 'GraduationCap', component: GraduationCap },
  { name: 'Award', component: Award },
  { name: 'Scale', component: Scale },
  { name: 'AlarmClockCheck', component: AlarmClockCheck },
  { name: 'AlarmClock', component: AlarmClock },
  { name: 'Bell', component: Bell },
  { name: 'BellDot', component: BellDot },
  { name: 'Megaphone', component: Megaphone },
  { name: 'MessageSquare', component: MessageSquare },
  { name: 'MessagesSquare', component: MessagesSquare },
  { name: 'MessageCircle', component: MessageCircle },
];

// 3. Paleta de cores
const colors = [
  '#64748b', '#ef4444', '#f97316', '#eab308',
  '#84cc16', '#22c55e', '#14b8a6', '#06b6d4',
  '#3b82f6', '#6366f1', '#8b5cf6', '#d946ef',
];

interface IconPickerProps {
  value: { icon: string; color: string };
  onChange: (value: { icon: string; color: string }) => void;
}

export default function IconPicker({ value, onChange }: IconPickerProps) {
  const SelectedIconComponent = icons.find(i => i.name === value.icon)?.component || Briefcase;

  return (
    <Popover.Root>
      <Popover.Trigger asChild>
        <button
          type="button"
          className="p-3 rounded-lg"
          style={{ backgroundColor: value.color }}
        >
          <SelectedIconComponent className="h-6 w-6 text-white" />
        </button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          sideOffset={5}
          className="bg-white rounded-lg shadow-xl p-5 w-70 border z-50 animate-in fade-in-0 zoom-in-95"
        >
          <p className="text-sm font-medium text-gray-500 mb-2">Ícone</p>
          <div className="grid grid-cols-6 gap-3 mb-4 max-h-40 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-400 scrollbar-track-gray-100">
            {icons.map(icon => (
              <button
                type="button"
                key={icon.name}
                onClick={() => onChange({ ...value, icon: icon.name })}
                className={`p-2 rounded-md border-2 transition ${
                  value.icon === icon.name
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-transparent hover:bg-gray-100'
                }`}
              >
                <icon.component className="h-5 w-5 text-gray-600" />
              </button>
            ))}
          </div>

          <p className="text-sm font-medium text-gray-500 mb-2">Cor</p>
          <div className="grid grid-cols-6 gap-2">
            {colors.map(color => (
              <button
                type="button"
                key={color}
                onClick={() => onChange({ ...value, color })}
                style={{ backgroundColor: color }}
                className={`h-8 w-8 rounded-full border-2 transition ${
                  value.color === color
                    ? 'border-white ring-2 ring-blue-500'
                    : 'border-transparent'
                }`}
              />
            ))}
          </div>

          <Popover.Arrow className="fill-white" />
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
