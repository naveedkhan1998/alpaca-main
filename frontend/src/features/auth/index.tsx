'use client';

import type React from 'react';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  LockIcon,
  UserPlusIcon,
  LineChart,
  Shield,
  BarChart4,
  Clock,
  TrendingUp,
  Sparkles,
  Activity,
} from 'lucide-react';
import Login from './components/Login';
import Registration from './components/Registration';

const LoginRegPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<string>('login');

  const features = [
    {
      icon: <LineChart className="w-3.5 h-3.5" />,
      title: 'Real-time Streaming',
      description: 'WebSocket feeds for live market data',
    },
    {
      icon: <BarChart4 className="w-3.5 h-3.5" />,
      title: 'TradingView Charts',
      description: 'Professional charting with indicators',
    },
    {
      icon: <Shield className="w-3.5 h-3.5" />,
      title: 'Django REST API',
      description: 'Robust Python/Django backend',
    },
    {
      icon: <Clock className="w-3.5 h-3.5" />,
      title: 'Docker Ready',
      description: 'Containerized deployment',
    },
    {
      icon: <Sparkles className="w-3.5 h-3.5" />,
      title: 'Free Tier',
      description: 'Start with 30 assets at no cost',
    },
  ];

  return (
    <div className="relative h-[100dvh] overflow-hidden bg-background font-mono">
      <div className="relative w-full h-full">
        <motion.div
          className="w-full h-full"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.25 }}
        >
          <div className="grid w-full h-full grid-cols-1 overflow-hidden lg:grid-cols-5 bg-background">
            {/* Left Panel - Features - Takes 3/5 of screen */}
            <div className="hidden col-span-3 p-8 xl:p-12 overflow-y-auto lg:flex lg:flex-col lg:justify-center bg-background border-r border-border/80">
              <div className="max-w-lg space-y-6">
                {/* Logo/Brand */}
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="flex items-center justify-center rounded-none size-8 border border-border/80 bg-background">
                      <img
                        src="/android-chrome-192x192.png"
                        alt="Alpaca Logo"
                        className="size-8"
                      />
                    </div>
                    <div>
                      <h3 className="text-xs font-mono font-black uppercase tracking-wider text-foreground">
                        Alpaca Trading
                      </h3>
                      <span className="inline-flex items-center gap-1 mt-0.5 text-[10px] font-mono uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                        <Activity className="w-2.5 h-2.5" />
                        Open Source
                      </span>
                    </div>
                  </div>
                </div>

                {/* Main Heading */}
                <div className="space-y-2 border-t border-border/80 pt-5">
                  <h1 className="text-xl font-mono font-black uppercase leading-tight tracking-wider text-foreground">
                    Market Data Streaming Platform
                  </h1>
                  <p className="text-xs leading-relaxed text-muted-foreground font-mono">
                    Full-stack starter kit for building real-time trading
                    dashboards with Django, React, and TradingView
                  </p>
                  <div className="flex items-center gap-1.5 pt-1">
                    <TrendingUp className="w-3.5 h-3.5 text-muted-foreground" />
                    <span className="text-[10.5px] font-mono uppercase tracking-wider text-muted-foreground">
                      Powered by Alpaca API
                    </span>
                  </div>
                </div>

                {/* Features List - Flat hairline rows */}
                <div className="border border-border/80 divide-y divide-border/80 bg-background">
                  {features.map((feature, index) => (
                    <div
                      key={index}
                      className="flex items-center gap-3 px-3.5 py-2.5 bg-background"
                    >
                      <div className="flex items-center justify-center w-7 h-7 rounded-none border border-border/80 bg-background text-muted-foreground shrink-0">
                        {feature.icon}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="text-[11px] font-mono font-bold uppercase tracking-wider text-foreground">
                          {feature.title}
                        </h3>
                        <p className="text-[10.5px] font-mono text-muted-foreground">
                          {feature.description}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Info Card */}
                <div className="p-3.5 border border-border/80 rounded-none bg-background space-y-1">
                  <div className="flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" />
                    <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-foreground">
                      Open Source Starter Kit
                    </span>
                  </div>
                  <p className="text-[11px] font-mono leading-relaxed text-muted-foreground">
                    Production-ready foundation for market data applications
                    with real-time WebSocket streaming and Docker deployment.
                  </p>
                </div>
              </div>
            </div>

            {/* Right Panel - Auth Forms - 2/5 */}
            <div className="relative flex items-start justify-center px-4 py-8 overflow-y-auto [@media(min-height:1080px)]:items-center col-span-full lg:col-span-2 lg:p-8 bg-background safe-top safe-bottom">
              <div className="w-full max-w-sm space-y-5">
                <Tabs
                  value={activeTab}
                  onValueChange={setActiveTab}
                  className="space-y-5"
                >
                  <TabsList className="w-full justify-start h-8 gap-6 rounded-none border-b border-border/80 bg-background p-0 font-mono">
                    <TabsTrigger
                      value="login"
                      className="h-full px-0 rounded-none border-b-2 border-transparent text-[10.5px] font-mono uppercase tracking-wider text-muted-foreground hover:text-foreground data-[state=active]:border-foreground data-[state=active]:text-foreground data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:font-bold cursor-pointer"
                    >
                      <LockIcon className="w-3 h-3 mr-1.5" />
                      Login
                    </TabsTrigger>
                    <TabsTrigger
                      value="registration"
                      className="h-full px-0 rounded-none border-b-2 border-transparent text-[10.5px] font-mono uppercase tracking-wider text-muted-foreground hover:text-foreground data-[state=active]:border-foreground data-[state=active]:text-foreground data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:font-bold cursor-pointer"
                    >
                      <UserPlusIcon className="w-3 h-3 mr-1.5" />
                      Register
                    </TabsTrigger>
                  </TabsList>

                  <AnimatePresence mode="wait">
                    <TabsContent value="login" className="mt-0">
                      <motion.div
                        key="login"
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.15 }}
                      >
                        <Login />
                      </motion.div>
                    </TabsContent>

                    <TabsContent value="registration" className="mt-0">
                      <motion.div
                        key="registration"
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.15 }}
                      >
                        <Registration />
                      </motion.div>
                    </TabsContent>
                  </AnimatePresence>
                </Tabs>

                <div className="pt-4 mt-4 text-center border-t border-border/80">
                  <p className="text-[10px] font-mono leading-relaxed text-muted-foreground">
                    By using this service, you agree to use it responsibly and
                    in accordance with Alpaca's terms of service.
                  </p>
                  <div className="flex items-center justify-center gap-1.5 mt-2">
                    <Shield className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                    <span className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground">
                      Secured connection
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default LoginRegPage;
