export const Alert = ({ className, children, ...props }) => {
  return (
    <div className={`p-4 rounded-md border ${className || ""}`} role="alert" {...props}>
      {children}
    </div>
  )
}
