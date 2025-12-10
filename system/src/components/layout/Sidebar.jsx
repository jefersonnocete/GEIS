import { NavLink } from 'react-router-dom'
import { motion } from 'framer-motion'
import { clsx } from 'clsx'

const Sidebar = ({ navigation, userRole }) => {
  return (
    <nav className="px-4 py-6 space-y-2">
      {navigation.map((item, index) => (
        <motion.div
          key={item.name}
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: index * 0.1 }}
        >
          <NavLink
            to={item.href}
            className={({ isActive }) =>
              clsx(
                'flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-colors duration-200',
                isActive
                  ? 'bg-blue-50 text-blue-700 border-r-2 border-blue-700'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
              )
            }
          >
            <item.icon className="mr-3 h-5 w-5 flex-shrink-0" />
            {item.name}
            {item.badge && (
              <span className="ml-auto bg-blue-100 text-blue-600 text-xs px-2 py-1 rounded-full">
                {item.badge}
              </span>
            )}
          </NavLink>
        </motion.div>
      ))}
    </nav>
  )
}

export default Sidebar