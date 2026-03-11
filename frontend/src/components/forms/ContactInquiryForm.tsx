'use client';

import { useState } from 'react';

interface ContactInquiryPayload {
  fullName: string;
  email: string;
  phone: string;
  relationship: string;
  inquiryType: string;
  childName: string;
  childAge: string;
  gradeInterest: string;
  message: string;
  preferredContactMethod: string;
  bestTimeToContact: string;
  consent: boolean;
}

const initialState: ContactInquiryPayload = {
  fullName: '',
  email: '',
  phone: '',
  relationship: '',
  inquiryType: '',
  childName: '',
  childAge: '',
  gradeInterest: '',
  message: '',
  preferredContactMethod: 'email',
  bestTimeToContact: '',
  consent: false
};

export default function ContactInquiryForm() {
  const [formData, setFormData] = useState<ContactInquiryPayload>(initialState);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const updateField = (field: keyof ContactInquiryPayload, value: string | boolean) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!formData.consent) {
      setError('Please provide consent so we can contact you.');
      return;
    }

    setSubmitting(true);
    setError('');
    setSuccess('');

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}/api/contact-inquiries`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: formData.fullName,
          email: formData.email,
          phone: formData.phone,
          relationship: formData.relationship,
          inquiryType: formData.inquiryType,
          childName: formData.childName,
          childAge: formData.childAge,
          gradeInterest: formData.gradeInterest,
          message: formData.message,
          preferredContactMethod: formData.preferredContactMethod,
          bestTimeToContact: formData.bestTimeToContact
        })
      });

      const result = await response.json().catch(() => null);
      if (!response.ok || !result?.success) {
        throw new Error(result?.error || 'Failed to send message');
      }

      setSuccess('Your message has been sent successfully. Our team will contact you shortly.');
      setFormData(initialState);
    } catch (submitError: any) {
      setError(submitError?.message || 'Failed to send message. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-xl p-8 shadow-lg space-y-6">
      {success && (
        <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg text-sm">
          {success}
        </div>
      )}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
          {error}
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">Your Full Name *</label>
          <input
            type="text"
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-royal-purple-500 focus:border-transparent"
            placeholder="Enter your complete name"
            value={formData.fullName}
            onChange={(e) => updateField('fullName', e.target.value)}
            required
          />
        </div>
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">Email Address *</label>
          <input
            type="email"
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-royal-purple-500 focus:border-transparent"
            placeholder="admin@fourierschool.com"
            value={formData.email}
            onChange={(e) => updateField('email', e.target.value)}
            required
          />
        </div>
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">Phone Number *</label>
          <input
            type="tel"
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-royal-purple-500 focus:border-transparent"
            placeholder="+234XXXXXXXXXX"
            value={formData.phone}
            onChange={(e) => updateField('phone', e.target.value)}
            required
          />
        </div>
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">Relationship to School</label>
          <select
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-royal-purple-500 focus:border-transparent"
            value={formData.relationship}
            onChange={(e) => updateField('relationship', e.target.value)}
          >
            <option value="">Please select</option>
            <option value="prospective-parent">Prospective Parent</option>
            <option value="current-parent">Current Parent</option>
            <option value="community-member">Community Member</option>
            <option value="education-partner">Education Partner</option>
            <option value="media-inquiry">Media Inquiry</option>
            <option value="job-applicant">Job Applicant</option>
            <option value="other">Other</option>
          </select>
        </div>
      </div>

      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">Type of Inquiry *</label>
        <select
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-royal-purple-500 focus:border-transparent"
          value={formData.inquiryType}
          onChange={(e) => updateField('inquiryType', e.target.value)}
          required
        >
          <option value="">Select inquiry type</option>
          <option value="admissions">Admissions Information</option>
          <option value="campus-tour">Campus Tour Request</option>
          <option value="fees-payment">Fees & Payment</option>
          <option value="academic-programs">Academic Programs</option>
          <option value="student-life">Student Life & Activities</option>
          <option value="facilities">Facilities & Resources</option>
          <option value="faculty-staff">Faculty & Staff</option>
          <option value="transportation">Transportation Services</option>
          <option value="employment">Employment Opportunities</option>
          <option value="general">General Information</option>
          <option value="feedback">Feedback/Suggestions</option>
          <option value="other">Other</option>
        </select>
      </div>

      <div className="bg-gray-50 p-6 rounded-lg">
        <h4 className="text-lg font-semibold text-gray-800 mb-4">Child Information (if applicable)</h4>
        <div className="grid md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Child's Name</label>
            <input
              type="text"
              className="w-full px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-royal-purple-500 focus:border-transparent"
              placeholder="Child's name"
              value={formData.childName}
              onChange={(e) => updateField('childName', e.target.value)}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Age</label>
            <input
              type="number"
              className="w-full px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-royal-purple-500 focus:border-transparent"
              placeholder="Age"
              min="2"
              max="18"
              value={formData.childAge}
              onChange={(e) => updateField('childAge', e.target.value)}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Grade Interest</label>
            <select
              className="w-full px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-royal-purple-500 focus:border-transparent"
              value={formData.gradeInterest}
              onChange={(e) => updateField('gradeInterest', e.target.value)}
            >
              <option value="">Select grade</option>
              <option value="nursery">Nursery</option>
              <option value="pre-primary">Pre-Primary</option>
              <option value="primary-1">Primary 1</option>
              <option value="primary-2">Primary 2</option>
              <option value="primary-3">Primary 3</option>
              <option value="primary-4">Primary 4</option>
              <option value="primary-5">Primary 5</option>
              <option value="primary-6">Primary 6</option>
              <option value="jss">Junior Secondary</option>
              <option value="sss">Senior Secondary</option>
            </select>
          </div>
        </div>
      </div>

      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">Your Message *</label>
        <textarea
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-royal-purple-500 focus:border-transparent"
          rows={6}
          placeholder="Please provide details about your inquiry, specific questions, or any additional information that would help us assist you better."
          value={formData.message}
          onChange={(e) => updateField('message', e.target.value)}
          required
        />
      </div>

      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">Preferred Contact Method</label>
        <div className="flex flex-wrap gap-4">
          {[
            { value: 'email', label: 'Email' },
            { value: 'phone', label: 'Phone Call' },
            { value: 'whatsapp', label: 'WhatsApp' },
            { value: 'visit', label: 'In-Person Visit' }
          ].map((method) => (
            <label key={method.value} className="flex items-center space-x-2">
              <input
                type="radio"
                name="contact-method"
                value={method.value}
                checked={formData.preferredContactMethod === method.value}
                onChange={(e) => updateField('preferredContactMethod', e.target.value)}
                className="w-4 h-4 text-royal-purple-600 border-gray-300 focus:ring-royal-purple-500"
              />
              <span className="text-gray-700">{method.label}</span>
            </label>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">Best Time to Contact You</label>
        <select
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-royal-purple-500 focus:border-transparent"
          value={formData.bestTimeToContact}
          onChange={(e) => updateField('bestTimeToContact', e.target.value)}
        >
          <option value="">No preference</option>
          <option value="morning">Morning (8:00 AM - 12:00 PM)</option>
          <option value="afternoon">Afternoon (12:00 PM - 4:00 PM)</option>
          <option value="evening">Evening (4:00 PM - 6:00 PM)</option>
          <option value="weekend">Weekend</option>
        </select>
      </div>

      <div className="bg-gray-50 p-4 rounded-lg">
        <label className="flex items-start space-x-3">
          <input
            type="checkbox"
            className="mt-1 w-5 h-5 text-royal-purple-600 border-gray-300 rounded focus:ring-royal-purple-500"
            checked={formData.consent}
            onChange={(e) => updateField('consent', e.target.checked)}
            required
          />
          <span className="text-sm text-gray-600">
            I consent to Fourier International School contacting me via the methods indicated above regarding my inquiry.
            I understand my information will be handled according to the school's privacy policy.
          </span>
        </label>
      </div>

      <div className="text-center pt-6">
        <button
          type="submit"
          disabled={submitting}
          className="btn-primary text-lg px-12 py-4 hover:transform hover:scale-105 transition-all duration-200 disabled:opacity-60"
        >
          {submitting ? 'Sending...' : 'Send Message'}
        </button>
        <p className="text-sm text-gray-600 mt-4">We typically respond to inquiries within 24 hours during business days.</p>
      </div>
    </form>
  );
}
