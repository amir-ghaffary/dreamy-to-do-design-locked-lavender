import React from 'react'

export default class ErrorBoundary extends React.Component{
  state={failed:false}
  static getDerivedStateFromError(){return {failed:true}}
  componentDidCatch(error,info){console.error('Dreamy To-Do render error',error,info)}
  render(){if(this.state.failed)return <main className="fatal-error" dir="rtl"><div><span>☾</span><h1>یک وقفهٔ کوچک پیش آمد</h1><p>برنامه نتوانست این بخش را نمایش دهد.</p><button onClick={()=>window.location.reload()}>بارگذاری دوباره</button></div></main>;return this.props.children}
}
