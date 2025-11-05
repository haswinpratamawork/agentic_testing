'use client';

import Image from 'next/image';
import { useState } from 'react';

// Translation object
const translations = {
  id: {
    login: 'LOGIN',
    corporateId: 'Corporate ID',
    userId: 'User ID',
    password: 'Kata Sandi',
    corporateIdPlaceholder: 'Masukkan Corporate ID Anda',
    userIdPlaceholder: 'Masukkan user ID anda',
    passwordPlaceholder: 'Masukkan kata sandi anda',
    forgotPassword: 'LUPA KATA SANDI?',
    submitButton: 'Masuk',
    tagline: 'Integrated Corporate Solution'
  },
  en: {
    login: 'LOGIN',
    corporateId: 'Corporate ID',
    userId: 'User ID',
    password: 'Password',
    corporateIdPlaceholder: 'Enter your Corporate ID',
    userIdPlaceholder: 'Enter your user ID',
    passwordPlaceholder: 'Enter your password',
    forgotPassword: 'FORGOT PASSWORD?',
    submitButton: 'Login',
    tagline: 'Integrated Corporate Solution'
  },
  zh: {
    login: '登录',
    corporateId: '企业ID',
    userId: '用户ID',
    password: '密码',
    corporateIdPlaceholder: '请输入您的企业ID',
    userIdPlaceholder: '请输入您的用户ID',
    passwordPlaceholder: '请输入您的密码',
    forgotPassword: '忘记密码？',
    submitButton: '登录',
    tagline: '综合企业解决方案'
  }
};

export default function LoginPage() {
  const [language, setLanguage] = useState<'id' | 'en' | 'zh'>('id');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [formData, setFormData] = useState({
    corporateId: '',
    userId: '',
    password: ''
  });
  const [error, setError] = useState('');

  const t = translations[language];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Check credentials
    if (
      formData.corporateId === '123' &&
      formData.userId === 'admin' &&
      formData.password === 'admin123'
    ) {
      // Login successful
      setIsLoggedIn(true);
    } else {
      // Login failed
      if (language === 'id') {
        setError('Corporate ID, User ID, atau Password salah!');
      } else if (language === 'en') {
        setError('Invalid Corporate ID, User ID, or Password!');
      } else {
        setError('企业ID、用户ID或密码错误！');
      }
    }
  };

  // Success page after login
  if (isLoggedIn) {
    return (
      <div className="min-h-screen flex flex-col" style={{ backgroundColor: '#fbfbfb' }}>
        {/* Header */}
        <header className="bg-white py-5 px-8 lg:px-16 border-b border-gray-100">
          <div className="max-w-[1600px] mx-auto flex justify-between items-center">
            {/* BRI Logo */}
            <div className="flex items-center">
              <Image 
                src="/logo-bri.png" 
                alt="BRI Logo" 
                width={120} 
                height={45}
                className="h-11 w-auto"
                priority
              />
            </div>
            
            {/* Language Selector */}
            <div className="flex items-center gap-2 text-sm">
              <span className="text-blue-600 text-xl">🌐</span>
              <button 
                onClick={() => setLanguage('id')}
                className={`${
                  language === 'id' 
                    ? 'text-orange-500 font-bold' 
                    : 'text-blue-600 font-semibold hover:text-orange-500'
                } transition-colors`}
              >
                ID
              </button>
              <span className="text-gray-400 font-light">|</span>
              <button 
                onClick={() => setLanguage('en')}
                className={`${
                  language === 'en' 
                    ? 'text-orange-500 font-bold' 
                    : 'text-blue-600 font-semibold hover:text-orange-500'
                } transition-colors`}
              >
                EN
              </button>
              <span className="text-gray-400 font-light">|</span>
              <button 
                onClick={() => setLanguage('zh')}
                className={`${
                  language === 'zh' 
                    ? 'text-orange-500 font-bold' 
                    : 'text-blue-600 font-semibold hover:text-orange-500'
                } transition-colors`}
              >
                中文
              </button>
            </div>
          </div>
        </header>

        {/* Success Content */}
        <main className="flex-1 flex items-center justify-center p-8">
          <div className="text-center max-w-2xl">
            {/* Success Icon */}
            <div className="mb-8 flex justify-center">
              <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center">
                <svg className="w-12 h-12 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
            </div>

            {/* Success Message */}
            <h1 className="text-4xl font-bold text-gray-800 mb-4">
              {language === 'id' && 'Login Berhasil!'}
              {language === 'en' && 'Login Successful!'}
              {language === 'zh' && '登录成功！'}
            </h1>
            
            <p className="text-xl text-gray-600 mb-8">
              {language === 'id' && 'Selamat datang di Qlola by BRI'}
              {language === 'en' && 'Welcome to Qlola by BRI'}
              {language === 'zh' && '欢迎来到 Qlola by BRI'}
            </p>

            {/* User Info */}
            <div className="bg-white rounded-xl shadow-lg p-8 mb-8 text-left">
              <h2 className="text-lg font-semibold text-gray-800 mb-4">
                {language === 'id' && 'Informasi Login'}
                {language === 'en' && 'Login Information'}
                {language === 'zh' && '登录信息'}
              </h2>
              <div className="space-y-3 text-gray-600">
                <p><strong>Corporate ID:</strong> {formData.corporateId}</p>
                <p><strong>User ID:</strong> {formData.userId}</p>
              </div>
            </div>

            {/* Logout Button */}
            <button
              onClick={() => {
                setIsLoggedIn(false);
                setFormData({ corporateId: '', userId: '', password: '' });
              }}
              className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-8 py-3 rounded-full transition-all duration-200 shadow-lg hover:shadow-xl"
            >
              {language === 'id' && 'Keluar'}
              {language === 'en' && 'Logout'}
              {language === 'zh' && '登出'}
            </button>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: '#fbfbfb' }}>
      {/* Header */}
      <header className="bg-white py-5 px-8 lg:px-16 border-b border-gray-100">
        <div className="max-w-[1600px] mx-auto flex justify-between items-center">
          {/* BRI Logo */}
          <div className="flex items-center">
            <Image 
              src="/logo-bri.png" 
              alt="BRI Logo" 
              width={120} 
              height={45}
              className="h-11 w-auto"
              priority
            />
          </div>
          
          {/* Language Selector */}
          <div className="flex items-center gap-2 text-sm">
            <span className="text-blue-600 text-xl">🌐</span>
            <button 
              onClick={() => setLanguage('id')}
              className={`${
                language === 'id' 
                  ? 'text-orange-500 font-bold' 
                  : 'text-blue-600 font-semibold hover:text-orange-500'
              } transition-colors`}
            >
              ID
            </button>
            <span className="text-gray-400 font-light">|</span>
            <button 
              onClick={() => setLanguage('en')}
              className={`${
                language === 'en' 
                  ? 'text-orange-500 font-bold' 
                  : 'text-blue-600 font-semibold hover:text-orange-500'
              } transition-colors`}
            >
              EN
            </button>
            <span className="text-gray-400 font-light">|</span>
            <button 
              onClick={() => setLanguage('zh')}
              className={`${
                language === 'zh' 
                  ? 'text-orange-500 font-bold' 
                  : 'text-blue-600 font-semibold hover:text-orange-500'
              } transition-colors`}
            >
              中文
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex items-center justify-center p-4 lg:p-8">
        <div className="w-full max-w-[1600px]">
          {/* Background Card with Pattern */}
          <div className="relative rounded-[2.5rem] shadow-2xl overflow-hidden" style={{ minHeight: '600px' }}>
            
            {/* Background Image */}
            <Image 
              src="/background-qlola.jpg" 
              alt="Background" 
              fill
              className="object-cover"
              priority
              quality={100}
            />

            {/* Content Grid */}
            <div className="relative grid lg:grid-cols-[1fr_1fr] gap-8 p-8 lg:p-16 items-center">
              
              {/* Left Side - Qlola Branding */}
              <div className="flex flex-col justify-center items-center lg:items-start">
                <div className="text-center lg:text-left">
                  {/* Qlola Logo */}
                  <div className="mb-6">
                    <Image 
                      src="/logo-qlola.png" 
                      alt="Qlola Logo" 
                      width={500} 
                      height={240}
                      className="w-[400px] lg:w-[480px] h-auto"
                      priority
                    />
                  </div>
                  
                  {/* Tagline */}
                  <h1 className="text-2xl lg:text-3xl font-light text-blue-900">
                    {t.tagline}
                  </h1>
                </div>
              </div>

              {/* Right Side - Login Form */}
              <div className="flex items-center justify-center lg:justify-end">
                <div className="w-full max-w-[420px]">
                  {/* Login Card */}
                  <div className="bg-blue-400/40 backdrop-blur-lg rounded-2xl overflow-hidden border-t-[5px] border-orange-500 shadow-2xl">
                    
                    {/* Login Header */}
                    <div className="bg-blue-600/70 backdrop-blur-sm py-4 px-8">
                      <h2 className="text-2xl font-bold text-white text-center">
                        {t.login}
                      </h2>
                    </div>

                    {/* Form Content */}
                    <div className="p-8">
                      <form onSubmit={handleSubmit} className="space-y-5">
                        
                        {/* Error Message */}
                        {error && (
                          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg text-sm">
                            {error}
                          </div>
                        )}
                        
                        {/* Corporate ID */}
                        <div>
                          <label className="block text-white text-sm font-semibold mb-2 flex items-center gap-1.5">
                            {t.corporateId}
                            <span className="inline-flex items-center justify-center w-[17px] h-[17px] text-[10px] border-2 border-white text-white rounded-full cursor-help font-bold leading-none">
                              i
                            </span>
                          </label>
                          <input
                            type="text"
                            placeholder={t.corporateIdPlaceholder}
                            value={formData.corporateId}
                            onChange={(e) => setFormData({...formData, corporateId: e.target.value})}
                            className="w-full px-4 py-3 rounded-lg bg-white text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-400 text-sm transition-all"
                          />
                        </div>

                        {/* User ID */}
                        <div>
                          <label className="block text-white text-sm font-semibold mb-2">
                            {t.userId}
                          </label>
                          <input
                            type="text"
                            placeholder={t.userIdPlaceholder}
                            value={formData.userId}
                            onChange={(e) => setFormData({...formData, userId: e.target.value})}
                            className="w-full px-4 py-3 rounded-lg bg-white text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-400 text-sm transition-all"
                          />
                        </div>

                        {/* Password */}
                        <div>
                          <label className="block text-white text-sm font-semibold mb-2">
                            {t.password}
                          </label>
                          <div className="relative">
                            <input
                              type={showPassword ? "text" : "password"}
                              placeholder={t.passwordPlaceholder}
                              value={formData.password}
                              onChange={(e) => setFormData({...formData, password: e.target.value})}
                              className="w-full px-4 py-3 rounded-lg bg-white text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-400 pr-12 text-sm transition-all"
                            />
                            <button
                              type="button"
                              onClick={() => setShowPassword(!showPassword)}
                              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 p-1 transition-colors"
                              aria-label={showPassword ? "Hide password" : "Show password"}
                            >
                              {showPassword ? (
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                </svg>
                              ) : (
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                                </svg>
                              )}
                            </button>
                          </div>
                          
                          {/* Forgot Password Link */}
                          <div className="text-right mt-2.5">
                            <a 
                              href="#" 
                              className="text-xs text-white hover:text-gray-100 underline transition-colors font-semibold tracking-wide"
                            >
                              {t.forgotPassword}
                            </a>
                          </div>
                        </div>

                        {/* Submit Button */}
                        <div className="pt-2">
                          <button
                            type="submit"
                            className="w-full bg-white/90 hover:bg-white text-gray-700 font-semibold py-3 rounded-full transition-all duration-200 text-sm shadow-lg hover:shadow-xl"
                          >
                            {t.submitButton}
                          </button>
                        </div>
                      </form>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}