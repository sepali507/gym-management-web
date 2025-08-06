export const Card = ({ className, children, ...props }) => {
  return (
    <div className={`bg-gray-800 border border-gray-600 rounded-lg shadow-sm ${className || ""}`} {...props}>
      {children}
    </div>
  )
}
