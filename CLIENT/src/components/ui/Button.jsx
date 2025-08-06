export const Button = ({ children, className, variant = "default", size = "default", ...props }) => {
  const baseStyles =
    "inline-flex items-center justify-center rounded-md font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none"

  const variants = {
    default: "bg-blue-600 text-white hover:bg-blue-700 focus-visible:ring-blue-500 border-0",
    outline: "border bg-transparent hover:bg-opacity-20 focus-visible:ring-2",
    ghost: "bg-transparent hover:bg-gray-700 hover:text-white focus-visible:ring-gray-500 border-0",
  }

  const sizes = {
    default: "h-10 py-2 px-4",
    sm: "h-8 px-3 text-sm",
    lg: "h-12 px-6",
  }

  return (
    <button className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${className || ""}`} {...props}>
      {children}
    </button>
  )
}
