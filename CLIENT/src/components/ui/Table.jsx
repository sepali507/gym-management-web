export const Table = ({ className, children, ...props }) => {
  return (
    <table className={`w-full caption-bottom text-sm ${className || ""}`} {...props}>
      {children}
    </table>
  )
}
