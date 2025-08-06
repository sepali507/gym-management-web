"use client"

import React, { useState } from "react"

export const Tabs = ({ defaultValue, className, children, ...props }) => {
  const [activeTab, setActiveTab] = useState(defaultValue)

  // Clone children and pass the activeTab state
  const childrenWithProps = React.Children.map(children, (child) => {
    if (React.isValidElement(child)) {
      return React.cloneElement(child, {
        activeTab,
        setActiveTab,
      })
    }
    return child
  })

  return (
    <div className={`w-full ${className || ""}`} {...props}>
      {childrenWithProps}
    </div>
  )
}

export const TabsList = ({ className, children, activeTab, setActiveTab, ...props }) => {
  return (
    <div className={`flex space-x-1 rounded-md bg-gray-100 p-1 ${className || ""}`} {...props}>
      {children}
    </div>
  )
}

export const TabsTrigger = ({ value, className, children, activeTab, setActiveTab, ...props }) => {
  const isActive = activeTab === value

  return (
    <button
      className={`px-3 py-1.5 text-sm font-medium rounded-md transition-all ${
        isActive ? "bg-white text-blue-700 shadow-sm" : "text-gray-600 hover:text-gray-900"
      } ${className || ""}`}
      onClick={() => setActiveTab(value)}
      {...props}
    >
      {children}
    </button>
  )
}

export const TabsContent = ({ value, className, children, activeTab, ...props }) => {
  if (activeTab !== value) return null

  return (
    <div className={`mt-2 rounded-md ${className || ""}`} {...props}>
      {children}
    </div>
  )
}
