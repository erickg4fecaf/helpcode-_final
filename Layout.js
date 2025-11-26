// Layout principal do aplicativo com navegação lateral
import React, { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { LayoutDashboard, PlusCircle, Menu, Users, BarChart3, Map, Shield, MessageCircle } from "lucide-react";
import { Toaster } from "@/components/ui/sonner";
import { motion, AnimatePresence } from "framer-motion";
import { base44 } from "@/api/base44Client";
import { Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarHeader, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";

export default function Layout({ children, currentPageName }) {
  const location = useLocation();
  const [userRole, setUserRole] = useState(null);

  useEffect(() => {
    const getRole = async () => {
      try {
        const user = await base44.auth.me();
        setUserRole(user.role);
      } catch {
        setUserRole(null);
      }
    };
    getRole();
  }, []);

  // Itens públicos
  const publicItems = [
    { title: "Nova Solicitação", url: createPageUrl("RequestSupport"), icon: PlusCircle },
  ];

  // Itens para atendentes
  const attendantItems = [
    { title: "Dashboard", url: createPageUrl("Dashboard"), icon: LayoutDashboard },
    { title: "Mapa", url: createPageUrl("Map"), icon: Map },
    { title: "Analytics", url: createPageUrl("Analytics"), icon: BarChart3 },
    { title: "Chat Equipe", url: createPageUrl("AttendantChat"), icon: MessageCircle },
  ];

  // Itens só para admin
  const adminOnlyItems = [
    { title: "Atendentes", url: createPageUrl("Attendants"), icon: Users },
    { title: "Admin", url: createPageUrl("Admin"), icon: Shield, isAdmin: true },
  ];

  // Navegação baseada no role
  const navigationItems = userRole === 'admin' 
    ? [...publicItems, ...attendantItems, ...adminOnlyItems]
    : userRole === 'attendant'
      ? [...publicItems, ...attendantItems]
      : publicItems;

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-gray-50">
        <Sidebar className="border-r border-gray-200">
          <SidebarHeader className="border-b border-gray-200 p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-cyan-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-lg">H</span>
              </div>
              <div>
                <h2 className="font-bold text-gray-900 text-lg">HelpCode</h2>
                <p className="text-xs text-gray-500">Sistema de Apoio</p>
              </div>
            </div>
          </SidebarHeader>
          
          <SidebarContent className="p-2">
            <SidebarGroup>
              <SidebarGroupLabel>Navegação</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {navigationItems.map((item) => (
                    <SidebarMenuItem key={item.title}>
                      <SidebarMenuButton asChild className={`${location.pathname === item.url ? 'bg-blue-50 text-blue-700' : ''} ${item.isAdmin ? 'border border-red-200 bg-red-50' : ''}`}>
                        <Link to={item.url} className="flex items-center gap-3 px-3 py-2">
                          <item.icon className="w-5 h-5" />
                          <span className="font-medium">{item.title}</span>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>
        </Sidebar>

        <main className="flex-1 flex flex-col">
          <header className="bg-white border-b border-gray-200 px-6 py-4 lg:hidden">
            <div className="flex items-center gap-4">
              <SidebarTrigger><Menu className="w-5 h-5" /></SidebarTrigger>
              <h1 className="text-xl font-semibold">HelpCode</h1>
            </div>
          </header>

          <AnimatePresence mode="wait">
            <motion.div key={location.pathname} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex-1 overflow-auto">
              {children}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
      <Toaster position="top-right" richColors />
    </SidebarProvider>
  );
}