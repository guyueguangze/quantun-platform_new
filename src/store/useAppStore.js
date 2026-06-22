import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const useAppStore = create(
  persist(
    (set) => ({
      // 当前语言
      language: 'zh-CN',
      // 侧边栏折叠状态
      collapsed: false,
      // 主题
      theme: 'light',
      
      // 设置语言
      setLanguage: (language) => set({ language }),
      
      // 切换侧边栏
      toggleCollapsed: () => set((state) => ({ collapsed: !state.collapsed })),
      
      // 设置侧边栏状态
      setCollapsed: (collapsed) => set({ collapsed }),
      
      // 设置主题
      setTheme: (theme) => set({ theme }),
    }),
    {
      name: 'app-storage',
      partialize: (state) => ({
        language: state.language,
        theme: state.theme,
      }),
    }
  )
);

export default useAppStore;

