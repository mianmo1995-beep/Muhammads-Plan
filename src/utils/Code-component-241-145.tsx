// Comprehensive Security Validation Utilities for CLKDIT
import { performanceMonitor } from './performance-monitoring';

interface ValidationResult {
  isValid: boolean;
  errors: string[];
  sanitizedValue?: any;
}

interface SecurityConfig {
  enableCSPHeaders: boolean;
  enableXSSProtection: boolean;
  enableInputSanitization: boolean;
  maxRequestSize: number;
  rateLimitWindow: number;
  rateLimitMaxRequests: number;
}

class SecurityValidator {
  private config: SecurityConfig = {
    enableCSPHeaders: true,
    enableXSSProtection: true,
    enableInputSanitization: true,
    maxRequestSize: 10 * 1024 * 1024, // 10MB
    rateLimitWindow: 60000, // 1 minute
    rateLimitMaxRequests: 100
  };

  private rateLimitStore = new Map<string, { count: number; resetTime: number }>();

  constructor(config?: Partial<SecurityConfig>) {
    if (config) {
      this.config = { ...this.config, ...config };
    }
    this.initializeSecurityHeaders();
  }

  private initializeSecurityHeaders() {
    if (typeof window !== 'undefined' && this.config.enableCSPHeaders) {
      // Set security headers via meta tags (for client-side)
      this.setSecurityMetaTags();
    }
  }

  private setSecurityMetaTags() {
    const meta = document.createElement('meta');
    meta.httpEquiv = 'Content-Security-Policy';
    meta.content = `
      default-src 'self';
      script-src 'self' 'unsafe-inline' https://www.googletagmanager.com https://www.google-analytics.com;
      style-src 'self' 'unsafe-inline' https://fonts.googleapis.com;
      img-src 'self' data: https: blob:;
      font-src 'self' https://fonts.gstatic.com;
      connect-src 'self' https://*.supabase.co https://www.google-analytics.com;
      frame-src 'none';
      object-src 'none';
      base-uri 'self';
      form-action 'self';
    `.replace(/\s+/g, ' ').trim();
    
    document.head.appendChild(meta);
  }

  // Input sanitization
  sanitizeString(input: string, options?: {
    maxLength?: number;
    allowHtml?: boolean;
    allowedChars?: RegExp;
  }): ValidationResult {
    if (typeof input !== 'string') {
      return { isValid: false, errors: ['Input must be a string'] };
    }

    const errors: string[] = [];
    let sanitized = input;

    // Length validation
    if (options?.maxLength && sanitized.length > options.maxLength) {
      sanitized = sanitized.substring(0, options.maxLength);
      errors.push(`Input truncated to ${options.maxLength} characters`);
    }

    // HTML sanitization
    if (!options?.allowHtml) {
      const htmlRegex = /<[^>]*>/g;
      if (htmlRegex.test(sanitized)) {
        sanitized = sanitized.replace(htmlRegex, '');
        errors.push('HTML tags removed');
      }
    }

    // Character validation
    if (options?.allowedChars && !options.allowedChars.test(sanitized)) {
      errors.push('Contains invalid characters');
      return { isValid: false, errors };
    }

    // XSS prevention
    const xssPatterns = [
      /<script[^>]*>.*?<\/script>/gi,
      /javascript:/gi,
      /on\w+\s*=/gi,
      /<iframe[^>]*>.*?<\/iframe>/gi,
      /eval\s*\(/gi,
      /expression\s*\(/gi
    ];

    for (const pattern of xssPatterns) {
      if (pattern.test(sanitized)) {
        errors.push('Potentially malicious content detected');
        return { isValid: false, errors };
      }
    }

    return {
      isValid: errors.length === 0,
      errors,
      sanitizedValue: sanitized
    };
  }

  // Email validation with security checks
  validateEmail(email: string): ValidationResult {
    const errors: string[] = [];

    if (!email || typeof email !== 'string') {
      return { isValid: false, errors: ['Email is required and must be a string'] };
    }

    // Basic email regex
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (!emailRegex.test(email)) {
      errors.push('Invalid email format');
    }

    // Check for common attack patterns
    const suspiciousPatterns = [
      /\.\./,  // Directory traversal
      /@.*@/,  // Multiple @ symbols
      /[<>'"]/,  // HTML/script injection chars
    ];

    for (const pattern of suspiciousPatterns) {
      if (pattern.test(email)) {
        errors.push('Email contains suspicious characters');
        break;
      }
    }

    // Length validation
    if (email.length > 254) {
      errors.push('Email too long');
    }

    const domain = email.split('@')[1];
    if (domain && domain.length > 253) {
      errors.push('Email domain too long');
    }

    return {
      isValid: errors.length === 0,
      errors,
      sanitizedValue: email.toLowerCase().trim()
    };
  }

  // Password strength validation
  validatePassword(password: string): ValidationResult {
    const errors: string[] = [];

    if (!password || typeof password !== 'string') {
      return { isValid: false, errors: ['Password is required'] };
    }

    // Length check
    if (password.length < 8) {
      errors.push('Password must be at least 8 characters long');
    }

    if (password.length > 128) {
      errors.push('Password is too long (max 128 characters)');
    }

    // Complexity checks
    const hasLowerCase = /[a-z]/.test(password);
    const hasUpperCase = /[A-Z]/.test(password);
    const hasNumbers = /\d/.test(password);
    const hasSpecialChars = /[!@#$%^&*(),.?":{}|<>]/.test(password);

    if (!hasLowerCase) errors.push('Password must contain lowercase letters');
    if (!hasUpperCase) errors.push('Password must contain uppercase letters');
    if (!hasNumbers) errors.push('Password must contain numbers');
    if (!hasSpecialChars) errors.push('Password must contain special characters');

    // Common password check
    const commonPasswords = [
      'password', '123456', '123456789', 'qwerty', 'abc123',
      'password123', 'admin', 'letmein', 'welcome', 'monkey'
    ];

    if (commonPasswords.includes(password.toLowerCase())) {
      errors.push('Password is too common');
    }

    // Sequential/repeated character check
    if (/(.)\1{2,}/.test(password)) {
      errors.push('Password cannot contain more than 2 consecutive identical characters');
    }

    return {
      isValid: errors.length === 0,
      errors,
      sanitizedValue: password // Don't sanitize passwords, just validate
    };
  }

  // Phone number validation (Pakistani format)
  validatePakistaniPhone(phone: string): ValidationResult {
    const errors: string[] = [];

    if (!phone || typeof phone !== 'string') {
      return { isValid: false, errors: ['Phone number is required'] };
    }

    // Remove all non-digit characters for validation
    const cleanPhone = phone.replace(/[^\d]/g, '');

    // Pakistani phone number patterns
    const pakistaniPatterns = [
      /^(\+92|92|0)?3[0-9]{9}$/, // Mobile
      /^(\+92|92|0)?[2-9][0-9]{7,8}$/, // Landline
    ];

    const isValid = pakistaniPatterns.some(pattern => pattern.test(cleanPhone));

    if (!isValid) {
      errors.push('Invalid Pakistani phone number format');
    }

    // Sanitize and format
    let sanitized = cleanPhone;
    if (sanitized.startsWith('92')) {
      sanitized = '+' + sanitized;
    } else if (sanitized.startsWith('0')) {
      sanitized = '+92' + sanitized.substring(1);
    } else if (!sanitized.startsWith('+92')) {
      sanitized = '+92' + sanitized;
    }

    return {
      isValid: errors.length === 0,
      errors,
      sanitizedValue: sanitized
    };
  }

  // File upload validation
  validateFileUpload(file: File, options?: {
    maxSize?: number;
    allowedTypes?: string[];
    allowedExtensions?: string[];
  }): ValidationResult {
    const errors: string[] = [];

    if (!file) {
      return { isValid: false, errors: ['File is required'] };
    }

    // Size validation
    const maxSize = options?.maxSize || this.config.maxRequestSize;
    if (file.size > maxSize) {
      errors.push(`File size exceeds limit of ${Math.round(maxSize / 1024 / 1024)}MB`);
    }

    // Type validation
    if (options?.allowedTypes && !options.allowedTypes.includes(file.type)) {
      errors.push(`File type ${file.type} is not allowed`);
    }

    // Extension validation
    if (options?.allowedExtensions) {
      const extension = file.name.split('.').pop()?.toLowerCase();
      if (!extension || !options.allowedExtensions.includes(extension)) {
        errors.push(`File extension .${extension} is not allowed`);
      }
    }

    // Filename validation
    const suspiciousFilenamePatterns = [
      /\.\./,  // Directory traversal
      /[<>:"|?*]/,  // Invalid filename characters
      /^\./,  // Hidden files
      /\.(exe|bat|cmd|scr|pif|com|vbs|js|jar|wsf)$/i  // Executable files
    ];

    for (const pattern of suspiciousFilenamePatterns) {
      if (pattern.test(file.name)) {
        errors.push('Filename contains suspicious characters or extension');
        break;
      }
    }

    return {
      isValid: errors.length === 0,
      errors,
      sanitizedValue: file
    };
  }

  // Rate limiting
  checkRateLimit(identifier: string, customLimits?: {
    windowMs?: number;
    maxRequests?: number;
  }): boolean {
    const windowMs = customLimits?.windowMs || this.config.rateLimitWindow;
    const maxRequests = customLimits?.maxRequests || this.config.rateLimitMaxRequests;
    const now = Date.now();

    const existing = this.rateLimitStore.get(identifier);

    if (!existing || now > existing.resetTime) {
      // Reset or create new entry
      this.rateLimitStore.set(identifier, {
        count: 1,
        resetTime: now + windowMs
      });
      return true;
    }

    if (existing.count >= maxRequests) {
      performanceMonitor.recordMetric('rate_limit_exceeded', 1);
      return false;
    }

    existing.count++;
    return true;
  }

  // SQL injection prevention
  validateSQLInput(input: string): ValidationResult {
    const errors: string[] = [];

    if (typeof input !== 'string') {
      return { isValid: false, errors: ['Input must be a string'] };
    }

    // SQL injection patterns
    const sqlPatterns = [
      /(\b(SELECT|INSERT|UPDATE|DELETE|DROP|CREATE|ALTER|EXEC|UNION|SCRIPT)\b)/gi,
      /(\b(OR|AND)\s+\d+\s*=\s*\d+)/gi,
      /(['"]\s*(OR|AND)\s*['"]\s*=\s*['"])/gi,
      /(--|\/\*|\*\/)/g,
      /(\b(EXEC|EXECUTE)\s*\()/gi,
      /(\bxp_\w+)/gi
    ];

    for (const pattern of sqlPatterns) {
      if (pattern.test(input)) {
        errors.push('Input contains potentially malicious SQL patterns');
        performanceMonitor.reportError({
          message: `SQL injection attempt detected: ${input.substring(0, 100)}`,
          timestamp: Date.now(),
          url: window.location.href,
          userAgent: navigator.userAgent
        });
        break;
      }
    }

    return {
      isValid: errors.length === 0,
      errors,
      sanitizedValue: input
    };
  }

  // JWT token validation (client-side checks)
  validateJWTFormat(token: string): ValidationResult {
    const errors: string[] = [];

    if (!token || typeof token !== 'string') {
      return { isValid: false, errors: ['Token is required'] };
    }

    // Basic JWT structure check
    const parts = token.split('.');
    if (parts.length !== 3) {
      errors.push('Invalid JWT format');
      return { isValid: false, errors };
    }

    try {
      // Decode header and payload (not signature verification)
      const header = JSON.parse(atob(parts[0]));
      const payload = JSON.parse(atob(parts[1]));

      // Check required fields
      if (!header.alg || !header.typ) {
        errors.push('Invalid JWT header');
      }

      if (!payload.exp || !payload.iat) {
        errors.push('Invalid JWT payload');
      }

      // Check expiration
      if (payload.exp && payload.exp * 1000 < Date.now()) {
        errors.push('Token has expired');
      }

    } catch (error) {
      errors.push('Invalid JWT encoding');
    }

    return {
      isValid: errors.length === 0,
      errors,
      sanitizedValue: token
    };
  }

  // Comprehensive input validation for forms
  validateFormData(data: Record<string, any>, schema: Record<string, {
    required?: boolean;
    type: 'string' | 'email' | 'phone' | 'password' | 'number' | 'file';
    maxLength?: number;
    minLength?: number;
    pattern?: RegExp;
    customValidator?: (value: any) => ValidationResult;
  }>): { isValid: boolean; errors: Record<string, string[]>; sanitizedData: Record<string, any> } {
    
    const errors: Record<string, string[]> = {};
    const sanitizedData: Record<string, any> = {};

    for (const [field, rules] of Object.entries(schema)) {
      const value = data[field];
      const fieldErrors: string[] = [];

      // Required check
      if (rules.required && (!value || (typeof value === 'string' && !value.trim()))) {
        fieldErrors.push(`${field} is required`);
        continue;
      }

      // Skip validation if not required and empty
      if (!rules.required && (!value || (typeof value === 'string' && !value.trim()))) {
        sanitizedData[field] = value;
        continue;
      }

      // Type-specific validation
      let validationResult: ValidationResult;

      switch (rules.type) {
        case 'email':
          validationResult = this.validateEmail(value);
          break;
        case 'phone':
          validationResult = this.validatePakistaniPhone(value);
          break;
        case 'password':
          validationResult = this.validatePassword(value);
          break;
        case 'string':
          validationResult = this.sanitizeString(value, {
            maxLength: rules.maxLength,
            allowedChars: rules.pattern
          });
          break;
        case 'number':
          const numValue = Number(value);
          validationResult = {
            isValid: !isNaN(numValue),
            errors: isNaN(numValue) ? ['Must be a valid number'] : [],
            sanitizedValue: numValue
          };
          break;
        case 'file':
          validationResult = this.validateFileUpload(value);
          break;
        default:
          validationResult = { isValid: true, errors: [], sanitizedValue: value };
      }

      // Add type-specific errors
      fieldErrors.push(...validationResult.errors);

      // Length validation for strings
      if (rules.type === 'string' && typeof value === 'string') {
        if (rules.minLength && value.length < rules.minLength) {
          fieldErrors.push(`Minimum length is ${rules.minLength} characters`);
        }
      }

      // Custom validation
      if (rules.customValidator && validationResult.isValid) {
        const customResult = rules.customValidator(validationResult.sanitizedValue);
        fieldErrors.push(...customResult.errors);
        if (customResult.sanitizedValue !== undefined) {
          validationResult.sanitizedValue = customResult.sanitizedValue;
        }
      }

      if (fieldErrors.length > 0) {
        errors[field] = fieldErrors;
      }

      sanitizedData[field] = validationResult.sanitizedValue;
    }

    return {
      isValid: Object.keys(errors).length === 0,
      errors,
      sanitizedData
    };
  }

  // Clean up rate limit store periodically
  cleanupRateLimitStore() {
    const now = Date.now();
    for (const [key, value] of this.rateLimitStore.entries()) {
      if (now > value.resetTime) {
        this.rateLimitStore.delete(key);
      }
    }
  }
}

// Create singleton instance
export const securityValidator = new SecurityValidator();

// React hook for form validation
export function useSecurityValidation() {
  return {
    validateEmail: securityValidator.validateEmail.bind(securityValidator),
    validatePassword: securityValidator.validatePassword.bind(securityValidator),
    validatePhone: securityValidator.validatePakistaniPhone.bind(securityValidator),
    sanitizeString: securityValidator.sanitizeString.bind(securityValidator),
    validateForm: securityValidator.validateFormData.bind(securityValidator),
    checkRateLimit: securityValidator.checkRateLimit.bind(securityValidator)
  };
}

// Initialize cleanup interval
if (typeof window !== 'undefined') {
  setInterval(() => {
    securityValidator.cleanupRateLimitStore();
  }, 60000); // Clean up every minute
}

export default securityValidator;