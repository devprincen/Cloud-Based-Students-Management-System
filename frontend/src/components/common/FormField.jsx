// src/components/common/FormField.jsx
// NEW FILE: a label + input wrapper with an optional icon on the left and a small hint below.
// Usage:
//   <FormField label="Email" required icon={MailIcon} hint="Cannot be changed">
//       <input className={`${inputClass} pl-11`} ... />
//   </FormField>
// (Add pl-11 to the input when you pass an icon, so the text does not touch the icon.)

function FormField({ label, required, icon: Icon, hint, children }) {
    return (
        <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-slate-700">
                {label} {required && <span className="text-red-500">*</span>}
            </span>
            <div className="relative">
                {Icon && <Icon className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />}
                {children}
            </div>
            {hint && <span className="mt-1.5 block text-xs text-slate-400">{hint}</span>}
        </label>
    );
}

export default FormField;