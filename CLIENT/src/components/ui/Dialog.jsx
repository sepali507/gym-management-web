"use client"

import React, { useState, useEffect } from "react"

export const Dialog = ({ open, onOpenChange, children, ...props }) => {
  const [isOpen, setIsOpen] = useState(open || false)

  useEffect(() => {
    if (open !== undefined) {
      setIsOpen(open)
    }
  }, [open])

  const handleOpenChange = (newOpen) => {
    setIsOpen(newOpen)
    if (onOpenChange) {
      onOpenChange(newOpen)
    }
  }

  // Clone children and pass the isOpen state
  const childrenWithProps = React.Children.map(children, (child) => {
    if (React.isValidElement(child)) {
      return React.cloneElement(child, {
        isOpen,
        onOpenChange: handleOpenChange,
      })
    }
    return child
  })

  return <div {...props}>{childrenWithProps}</div>
}

export const DialogTrigger = ({ asChild, children, onOpenChange, ...props }) => {
  const handleClick = () => {
    if (onOpenChange) {
      onOpenChange(true)
    }
  }

  if (asChild && React.isValidElement(children)) {
    return React.cloneElement(children, {
      ...props,
      onClick: (e) => {
        children.props.onClick?.(e)
        handleClick()
      },
    })
  }

  return (
    <button onClick={handleClick} {...props}>
      {children}
    </button>
  )
}

export const DialogContent = ({ className, children, isOpen, onOpenChange, ...props }) => {
  if (!isOpen) return null

  const handleBackdropClick = () => {
    if (onOpenChange) {
      onOpenChange(false)
    }
  }

  const handleContentClick = (e) => {
    e.stopPropagation()
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50"
      onClick={handleBackdropClick}
    >
      <div
        className={`bg-gray-800 text-white rounded-lg shadow-lg max-w-md w-full max-h-[85vh] overflow-auto p-6 border border-gray-600 ${className || ""}`}
        onClick={handleContentClick}
        {...props}
      >
        {children}
      </div>
    </div>
  )
}

export const DialogHeader = ({ className, children, ...props }) => {
  return (
    <div className={`flex flex-col space-y-1.5 text-center sm:text-left mb-4 ${className || ""}`} {...props}>
      {children}
    </div>
  )
}

export const DialogTitle = ({ className, children, ...props }) => {
  return (
    <h3 className={`text-lg font-semibold ${className || ""}`} {...props}>
      {children}
    </h3>
  )
}
