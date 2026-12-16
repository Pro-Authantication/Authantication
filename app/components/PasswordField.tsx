"use client";

import {useState} from "react";

type PasswordFieldProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  autoComplete: string;
  placeholder?: string;
  required?: boolean;
  minLength?: number;
  maxLength?: number;
  pattern?: string;
  hint?: string;
  id?: string;
};

export default function PasswordField({
  label,value,onChange,autoComplete,placeholder,required=true,
  minLength,maxLength,pattern,hint,id
}:PasswordFieldProps){
  const[visible,setVisible]=useState(false);
  return <label className="field" htmlFor={id}>
    <span>{label}</span>
    <div className="password-control">
      <input
        id={id}
        type={visible?"text":"password"}
        value={value}
        onChange={event=>onChange(event.target.value)}
        autoComplete={autoComplete}
        placeholder={placeholder}
        required={required}
        minLength={minLength}
        maxLength={maxLength}
        pattern={pattern}
      />
      <button
        className="password-toggle"
        type="button"
        onClick={()=>setVisible(value=>!value)}
        aria-label={visible?"Hide password":"Show password"}
        aria-pressed={visible}
      >
        {visible?<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3l18 18M10.6 10.6a2 2 0 0 0 2.8 2.8"/><path d="M9.9 5.2A10.8 10.8 0 0 1 12 5c5.2 0 8.8 4.8 9.5 6-.3.5-1.2 1.8-2.9 3.1M6.2 6.2C4.5 7.4 3.3 9 2.5 11c.7 1.2 4.3 6 9.5 6 1 0 1.9-.2 2.7-.5"/></svg>:<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 12s3.4-6 9.5-6 9.5 6 9.5 6-3.4 6-9.5 6-9.5-6-9.5-6Z"/><circle cx="12" cy="12" r="2.5"/></svg>}
      </button>
    </div>
    {hint&&<small className="password-hint">{hint}</small>}
  </label>;
}