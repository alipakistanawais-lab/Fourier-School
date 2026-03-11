'use client';

import React, { useState } from 'react';
import { apiClient, formatFormDataForAPI, validateApplicationForm, handleApiError } from '@/lib/api';

interface ApplicationFormProps {
  onSuccess?: () => void;
  onError?: (error: string) => void;
}

const ApplicationForm: React.FC<ApplicationFormProps> = ({ onSuccess, onError }) => {
  const [formData, setFormData] = useState({
    // Student Information
    studentName: '',
    dateOfBirth: '',
    gender: '',
    grade: '',
    address: '',
    
    // Parent/Guardian Information
    fatherName: '',
    motherName: '',
    fatherOccupation: '',
    motherOccupation: '',
    primaryPhone: '',
    parentEmail: '',
    
    // Educational Background
    previousSchool: '',
    currentGrade: '',
    academicStrengths: '',
    medicalInfo: '',
    
    // Additional Information
    hearAboutUs: '',
    educationalGoals: '',
    preferredStartDate: '',
    
    // Terms and Conditions
    termsAccepted: false,
    applicationComplete: false,
    schoolPolicies: false,
    communicationConsent: false,
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [statusMessage, setStatusMessage] = useState('');

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    
    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked;
      setFormData(prev => ({
        ...prev,
        [name]: checked
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate form
    const validation = validateApplicationForm(formData);
    if (!validation.isValid) {
      setSubmitStatus('error');
      setStatusMessage(`Please fix the following errors: ${validation.errors.join(', ')}`);
      onError?.(validation.errors.join(', '));
      return;
    }

    // Check required terms
    if (!formData.termsAccepted || !formData.applicationComplete || !formData.schoolPolicies) {
      setSubmitStatus('error');
      setStatusMessage('Please accept all required terms and conditions to proceed');
      onError?.('Please accept all required terms and conditions to proceed');
      return;
    }

    setIsSubmitting(true);
    setSubmitStatus('idle');
    setStatusMessage('');

    try {
      // Format data for API
      const apiData = formatFormDataForAPI(formData);
      
      // Submit application
      const response = await apiClient.submitApplication(apiData);
      
      if (response.success) {
        setSubmitStatus('success');
        setStatusMessage('Application submitted successfully! You will be contacted within 48 hours.');
        onSuccess?.();
        
        // Reset form
        setFormData({
          studentName: '',
          dateOfBirth: '',
          gender: '',
          grade: '',
          address: '',
          fatherName: '',
          motherName: '',
          fatherOccupation: '',
          motherOccupation: '',
          primaryPhone: '',
          parentEmail: '',
          previousSchool: '',
          currentGrade: '',
          academicStrengths: '',
          medicalInfo: '',
          hearAboutUs: '',
          educationalGoals: '',
          preferredStartDate: '',
          termsAccepted: false,
          applicationComplete: false,
          schoolPolicies: false,
          communicationConsent: false,
        });
      } else {
        throw new Error(response.error || 'Application submission failed');
      }
    } catch (error) {
      const errorMessage = handleApiError(error);
      setSubmitStatus('error');
      setStatusMessage(errorMessage);
      onError?.(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <form onSubmit={handleSubmit} className="bg-white rounded-xl p-8 shadow-lg space-y-8">
        {/* Status Messages */}
        {submitStatus === 'success' && (
          <div className="bg-green-50 border-l-4 border-green-400 p-4 mb-6">
            <div className="flex">
              <div className="flex-shrink-0">
                <span className="text-green-600 text-xl">✅</span>
              </div>
              <div className="ml-3">
                <p className="text-sm text-green-700 font-medium">{statusMessage}</p>
              </div>
            </div>
          </div>
        )}
        
        {submitStatus === 'error' && (
          <div className="bg-red-50 border-l-4 border-red-400 p-4 mb-6">
            <div className="flex">
              <div className="flex-shrink-0">
                <span className="text-red-600 text-xl">❌</span>
              </div>
              <div className="ml-3">
                <p className="text-sm text-red-700 font-medium">{statusMessage}</p>
              </div>
            </div>
          </div>
        )}

        {/* Student Information */}
        <div>
          <h3 className="text-2xl font-bold text-gray-800 mb-6">Student Information</h3>
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Student's Full Name *
              </label>
              <input 
                type="text" 
                name="studentName"
                value={formData.studentName}
                onChange={handleInputChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-royal-purple-500 focus:border-transparent"
                placeholder="Enter student's complete name"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Date of Birth *
              </label>
              <input 
                type="date" 
                name="dateOfBirth"
                value={formData.dateOfBirth}
                onChange={handleInputChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-royal-purple-500 focus:border-transparent"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Gender *
              </label>
              <select 
                name="gender"
                value={formData.gender}
                onChange={handleInputChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-royal-purple-500 focus:border-transparent" 
                required
              >
                <option value="">Select Gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Grade Level Applying For *
              </label>
              <select 
                name="grade"
                value={formData.grade}
                onChange={handleInputChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-royal-purple-500 focus:border-transparent" 
                required
              >
                <option value="">Select Grade Level</option>
                <option value="nursery">Nursery (Ages 2-3)</option>
                <option value="pre-primary">Pre-Primary (Ages 4-5)</option>
                <option value="primary-1">Primary 1 (Age 6)</option>
                <option value="primary-2">Primary 2 (Age 7)</option>
                <option value="primary-3">Primary 3 (Age 8)</option>
                <option value="primary-4">Primary 4 (Age 9)</option>
                <option value="primary-5">Primary 5 (Age 10)</option>
                <option value="primary-6">Primary 6 (Age 11)</option>
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Home Address *
              </label>
              <textarea 
                name="address"
                value={formData.address}
                onChange={handleInputChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-royal-purple-500 focus:border-transparent"
                rows={3}
                placeholder="Complete residential address"
                required
              ></textarea>
            </div>
          </div>
        </div>

        {/* Parent/Guardian Information */}
        <div>
          <h3 className="text-2xl font-bold text-gray-800 mb-6">Parent/Guardian Information</h3>
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Father's Full Name *
              </label>
              <input 
                type="text" 
                name="fatherName"
                value={formData.fatherName}
                onChange={handleInputChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-royal-purple-500 focus:border-transparent"
                placeholder="Father's complete name"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Mother's Full Name *
              </label>
              <input 
                type="text" 
                name="motherName"
                value={formData.motherName}
                onChange={handleInputChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-royal-purple-500 focus:border-transparent"
                placeholder="Mother's complete name"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Father's Occupation
              </label>
              <input 
                type="text" 
                name="fatherOccupation"
                value={formData.fatherOccupation}
                onChange={handleInputChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-royal-purple-500 focus:border-transparent"
                placeholder="Father's profession/occupation"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Mother's Occupation
              </label>
              <input 
                type="text" 
                name="motherOccupation"
                value={formData.motherOccupation}
                onChange={handleInputChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-royal-purple-500 focus:border-transparent"
                placeholder="Mother's profession/occupation"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Primary Contact Phone *
              </label>
              <input 
                type="tel" 
                name="primaryPhone"
                value={formData.primaryPhone}
                onChange={handleInputChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-royal-purple-500 focus:border-transparent"
                placeholder="+234XXXXXXXXXX"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Email Address *
              </label>
              <input 
                type="email" 
                name="parentEmail"
                value={formData.parentEmail}
                onChange={handleInputChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-royal-purple-500 focus:border-transparent"
                placeholder="admin@fourierschool.com"
                required
              />
            </div>
          </div>
        </div>

        {/* Educational Background */}
        <div>
          <h3 className="text-2xl font-bold text-gray-800 mb-6">Educational Background</h3>
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Previous School Name
              </label>
              <input 
                type="text" 
                name="previousSchool"
                value={formData.previousSchool}
                onChange={handleInputChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-royal-purple-500 focus:border-transparent"
                placeholder="Name of current/previous school"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Current Grade/Class
              </label>
              <input 
                type="text" 
                name="currentGrade"
                value={formData.currentGrade}
                onChange={handleInputChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-royal-purple-500 focus:border-transparent"
                placeholder="Current grade level"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Academic Strengths & Interests
              </label>
              <textarea 
                name="academicStrengths"
                value={formData.academicStrengths}
                onChange={handleInputChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-royal-purple-500 focus:border-transparent"
                rows={3}
                placeholder="Describe student's academic strengths, interests, and favorite subjects"
              ></textarea>
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Special Needs or Medical Conditions
              </label>
              <textarea 
                name="medicalInfo"
                value={formData.medicalInfo}
                onChange={handleInputChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-royal-purple-500 focus:border-transparent"
                rows={3}
                placeholder="Any learning differences, medical conditions, or special requirements (Optional)"
              ></textarea>
            </div>
          </div>
        </div>

        {/* Additional Information */}
        <div>
          <h3 className="text-2xl font-bold text-gray-800 mb-6">Additional Information</h3>
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                How did you hear about Fourier International School?
              </label>
              <select 
                name="hearAboutUs"
                value={formData.hearAboutUs}
                onChange={handleInputChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-royal-purple-500 focus:border-transparent"
              >
                <option value="">Please select</option>
                <option value="website">School Website</option>
                <option value="referral">Friend/Family Referral</option>
                <option value="social-media">Social Media</option>
                <option value="advertisement">Advertisement</option>
                <option value="community">Community Event</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                What are your educational goals for your child?
              </label>
              <textarea 
                name="educationalGoals"
                value={formData.educationalGoals}
                onChange={handleInputChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-royal-purple-500 focus:border-transparent"
                rows={4}
                placeholder="Share your expectations and goals for your child's education at our school"
              ></textarea>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Preferred Start Date
              </label>
              <select 
                name="preferredStartDate"
                value={formData.preferredStartDate}
                onChange={handleInputChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-royal-purple-500 focus:border-transparent"
              >
                <option value="">Select preferred term</option>
                <option value="current">As soon as possible</option>
                <option value="next-term">Next term</option>
                <option value="september">September (New Academic Year)</option>
                <option value="january">January Term</option>
                <option value="april">April Term</option>
              </select>
            </div>
          </div>
        </div>

        {/* Terms and Conditions */}
        <div className="bg-gray-50 p-6 rounded-lg">
          <h4 className="text-lg font-semibold text-gray-800 mb-4">Terms and Conditions</h4>
          <div className="space-y-3">
            <label className="flex items-start space-x-3">
              <input 
                type="checkbox" 
                name="termsAccepted"
                checked={formData.termsAccepted}
                onChange={handleInputChange}
                className="mt-1 w-5 h-5 text-royal-purple-600 border-gray-300 rounded focus:ring-royal-purple-500" 
                required 
              />
              <span className="text-sm text-gray-600">
                I certify that all information provided in this application is true and complete to the best of my knowledge.
              </span>
            </label>
            <label className="flex items-start space-x-3">
              <input 
                type="checkbox" 
                name="applicationComplete"
                checked={formData.applicationComplete}
                onChange={handleInputChange}
                className="mt-1 w-5 h-5 text-royal-purple-600 border-gray-300 rounded focus:ring-royal-purple-500" 
                required 
              />
              <span className="text-sm text-gray-600">
                I understand that incomplete applications may delay the admission process.
              </span>
            </label>
            <label className="flex items-start space-x-3">
              <input 
                type="checkbox" 
                name="schoolPolicies"
                checked={formData.schoolPolicies}
                onChange={handleInputChange}
                className="mt-1 w-5 h-5 text-royal-purple-600 border-gray-300 rounded focus:ring-royal-purple-500" 
                required 
              />
              <span className="text-sm text-gray-600">
                I agree to comply with all school policies, procedures, and fee payment requirements.
              </span>
            </label>
            <label className="flex items-start space-x-3">
              <input 
                type="checkbox" 
                name="communicationConsent"
                checked={formData.communicationConsent}
                onChange={handleInputChange}
                className="mt-1 w-5 h-5 text-royal-purple-600 border-gray-300 rounded focus:ring-royal-purple-500" 
              />
              <span className="text-sm text-gray-600">
                I consent to receive communications from Fourier International School regarding this application and school updates.
              </span>
            </label>
          </div>
        </div>

        {/* Submit Button */}
        <div className="text-center pt-6">
          <button 
            type="submit" 
            disabled={isSubmitting}
            className={`btn-primary text-lg px-12 py-4 hover:transform hover:scale-105 transition-all duration-200 ${
              isSubmitting ? 'opacity-70 cursor-not-allowed' : ''
            }`}
          >
            {isSubmitting ? (
              <span className="flex items-center">
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Submitting...
              </span>
            ) : (
              'Submit Application'
            )}
          </button>
          <p className="text-sm text-gray-600 mt-4">
            After submission, you will receive a confirmation email and be contacted within 48 hours to schedule an assessment.
          </p>
        </div>
      </form>
    </div>
  );
};

export default ApplicationForm;