import React from 'react';

const Input = React.forwardRef(({
  label,
  error,
  id,
  className = '',
  inputClassName = '',
  labelClassName = '',
  ...props
}, ref) => {
  return (
    <div className={`w-full ${className}`}>
      {label && (
        <label htmlFor={id} className={`block text-sm font-medium text-gray-700 mb-1 ${labelClassName}`}>
          {label}
        </label>
      )}
      <input
        id={id}
        ref={ref}
        className={`
          block w-full border rounded-md shadow-sm sm:text-sm px-3 py-2 transition-colors outline-none
          ${error 
            ? 'border-red-300 text-red-900 placeholder-red-300 focus:ring-2 focus:ring-red-500 focus:border-red-500' 
            : 'border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500'
          }
          disabled:bg-gray-100 disabled:text-gray-500 disabled:cursor-not-allowed
          ${inputClassName}
        `}
        {...props}
      />
      {error && (
        <p className="mt-1 text-sm text-red-600">{error}</p>
      )}
    </div>
  );
});

Input.displayName = 'Input';

export default Input;
