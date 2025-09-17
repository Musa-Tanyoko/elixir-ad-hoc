import { WizardData } from '../types/wizard';

export interface RegoPolicyConfig {
  dataAccess: string[];
  externalServices: string[];
  rateLimit: string;
  selectedAIFeatures: string;
}

/**
 * Generates Rego policy code from wizard data selections
 * This implements the epic requirement for frontend logic to generate Rego policy code
 */
export function generateRegoPolicy(wizardData: WizardData): string {
  const { dataAccess, externalServices, rateLimit, selectedAIFeatures } = wizardData;
  
  if (!selectedAIFeatures) {
    return generateDefaultPolicy();
  }

  const policyLines: string[] = [];
  
  // Package declaration
  policyLines.push('package agent.authz');
  policyLines.push('');
  
  // Default deny
  policyLines.push('default allow = false');
  policyLines.push('');
  
  // Allow rules based on data access permissions
  if (dataAccess.length > 0) {
    policyLines.push('# Data access permissions');
    dataAccess.forEach(permission => {
      const resource = getResourceFromPermission(permission);
      policyLines.push(`allow {`);
      policyLines.push(`  input.action.type == "data_access"`);
      policyLines.push(`  input.action.resource == "${resource}"`);
      policyLines.push(`}`);
      policyLines.push('');
    });
  }
  
  // Allow rules based on external services
  if (externalServices.length > 0) {
    policyLines.push('# External service permissions');
    externalServices.forEach(service => {
      const serviceName = getServiceName(service);
      policyLines.push(`allow {`);
      policyLines.push(`  input.action.type == "external_api"`);
      policyLines.push(`  input.action.service == "${serviceName}"`);
      policyLines.push(`}`);
      policyLines.push('');
    });
  }
  
  // Rate limiting rules
  if (rateLimit && rateLimit !== 'unlimited') {
    policyLines.push('# Rate limiting');
    const limit = parseInt(rateLimit);
    policyLines.push(`allow {`);
    policyLines.push(`  input.action.type == "rate_limit_check"`);
    policyLines.push(`  input.action.requests_per_hour <= ${limit}`);
    policyLines.push(`}`);
    policyLines.push('');
  }
  
  // AI feature specific rules
  policyLines.push('# AI feature specific permissions');
  const featureRules = getFeatureSpecificRules(selectedAIFeatures);
  policyLines.push(...featureRules);
  
  // Helper functions
  policyLines.push('');
  policyLines.push('# Helper functions');
  policyLines.push('is_authenticated {');
  policyLines.push('  input.user != null');
  policyLines.push('  input.user.id != ""');
  policyLines.push('}');
  policyLines.push('');
  
  policyLines.push('is_within_time_window {');
  policyLines.push('  input.timestamp != null');
  policyLines.push('  time.now_ns() - input.timestamp < 3600000000000'); // 1 hour in nanoseconds
  policyLines.push('}');
  
  return policyLines.join('\n');
}

function generateDefaultPolicy(): string {
  return `package agent.authz

# Default policy when no AI features are selected
default allow = false

# Only allow basic read operations
allow {
  input.action.type == "read"
  input.action.resource == "project_info"
}

# Helper functions
is_authenticated {
  input.user != null
  input.user.id != ""
}`;
}

function getResourceFromPermission(permission: string): string {
  const resourceMap: Record<string, string> = {
    'projects': 'project_data',
    'user-stories': 'user_stories',
    'project-assets': 'project_assets',
    'users': 'user_profiles',
    'analytics': 'analytics_data',
    'settings': 'system_settings'
  };
  return resourceMap[permission] || permission;
}

function getServiceName(service: string): string {
  const serviceMap: Record<string, string> = {
    'github-api': 'github',
    'jira-api': 'jira',
    'email-service': 'email',
    'slack-api': 'slack',
    'calendar-api': 'calendar',
    'storage-api': 'cloud_storage'
  };
  return serviceMap[service] || service;
}

function getFeatureSpecificRules(features: string | string[]): string[] {
  const rules: string[] = [];
  const featureArray = Array.isArray(features) ? features : [features];
  
  for (const feature of featureArray) {
    switch (feature) {
      case 'chatbot':
        rules.push('allow {');
        rules.push('  input.action.type == "chat_interaction"');
        rules.push('  input.action.context == "customer_support"');
        rules.push('}');
        break;
        
      case 'agent':
        rules.push('allow {');
        rules.push('  input.action.type == "autonomous_task"');
        rules.push('  input.action.scope == "project_management"');
        rules.push('}');
        break;
        
      case 'analytics':
        rules.push('allow {');
        rules.push('  input.action.type == "data_analysis"');
        rules.push('  input.action.dataset == "business_metrics"');
        rules.push('}');
        break;
        
      case 'predictive':
        rules.push('allow {');
        rules.push('  input.action.type == "ml_prediction"');
        rules.push('  input.action.model == "forecasting"');
        rules.push('}');
        break;
        
      case 'threat':
        rules.push('allow {');
        rules.push('  input.action.type == "security_scan"');
        rules.push('  input.action.target == "system_monitoring"');
        rules.push('}');
        break;
        
      case 'ocr':
        rules.push('allow {');
        rules.push('  input.action.type == "document_processing"');
        rules.push('  input.action.format == "text_extraction"');
        rules.push('}');
        break;
    }
  }
  
  return rules;
}

/**
 * Validates generated Rego policy syntax
 */
export function validateRegoPolicy(policy: string): { isValid: boolean; errors: string[] } {
  const errors: string[] = [];
  
  // Basic syntax checks
  if (!policy.includes('package agent.authz')) {
    errors.push('Missing package declaration');
  }
  
  if (!policy.includes('default allow')) {
    errors.push('Missing default allow rule');
  }
  
  if (!policy.includes('allow {')) {
    errors.push('Missing allow rules');
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
}
