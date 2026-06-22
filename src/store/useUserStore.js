import { create } from 'zustand'
import { persist } from 'zustand/middleware'

const useUserStore = create(
  persist(
    (set) => ({
      // 用户信息
      userInfo: null,
      // token
      token: null,

      // 设置用户信息
      setUserInfo: (userInfo) => set({ userInfo }),

      // 设置 token
      setToken: (token) => {
        if (token) {
          localStorage.setItem('token', token)
        } else {
          localStorage.removeItem('token')
        }
        set({ token })
      },

      // 清除用户信息
      clearUser: () => {
        localStorage.removeItem('token')
        set({ userInfo: null, token: null })
      },
    }),
    {
      name: 'user-storage',
      partialize: (state) => ({
        userInfo: state.userInfo,
        token: state.token,
      }),
    }
  )
)

export default useUserStore
