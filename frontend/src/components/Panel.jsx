import { motion } from 'framer-motion';
import { classNames } from '../lib/format';

export default function Panel({ children, className = '', delay = 0 }) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.32, delay }}
      className={classNames('panel p-6', className)}
    >
      {children}
    </motion.section>
  );
}
