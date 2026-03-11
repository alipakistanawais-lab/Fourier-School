const fs = require('fs').promises;
const path = require('path');

const DATA_DIR = path.join(__dirname, '../data');
const FEES_FILE = path.join(DATA_DIR, 'fees.json');
const INVOICES_FILE = path.join(DATA_DIR, 'invoices.json');
const PAYMENTS_FILE = path.join(DATA_DIR, 'payments.json');

// Initialize fee files
async function initFeeFiles() {
  try {
    // Initialize fees.json (fee structure/categories)
    try {
      await fs.access(FEES_FILE);
    } catch {
      const defaultFees = [
        {
          id: 'tuition-primary',
          name: 'Tuition Fee - Primary',
          amount: 150000,
          category: 'tuition',
          term: 'TERM1',
          year: 2026,
        },
        {
          id: 'tuition-secondary',
          name: 'Tuition Fee - Secondary',
          amount: 200000,
          category: 'tuition',
          term: 'TERM1',
          year: 2026,
        },
        {
          id: 'activity-fee',
          name: 'Activity Fee',
          amount: 25000,
          category: 'activities',
          term: 'TERM1',
          year: 2026,
        },
        {
          id: 'transport-fee',
          name: 'Transport Fee',
          amount: 50000,
          category: 'services',
          term: 'TERM1',
          year: 2026,
        },
        {
          id: 'exam-fee',
          name: 'Exam Registration Fee',
          amount: 15000,
          category: 'exam',
          term: 'TERM1',
          year: 2026,
        },
      ];
      await fs.writeFile(FEES_FILE, JSON.stringify(defaultFees, null, 2));
    }

    // Initialize invoices.json
    try {
      await fs.access(INVOICES_FILE);
    } catch {
      await fs.writeFile(INVOICES_FILE, JSON.stringify([], null, 2));
    }

    // Initialize payments.json
    try {
      await fs.access(PAYMENTS_FILE);
    } catch {
      await fs.writeFile(PAYMENTS_FILE, JSON.stringify([], null, 2));
    }

    console.log('✓ Fee database files initialized');
  } catch (error) {
    console.error('Error initializing fee files:', error);
  }
}

// === FEES MANAGEMENT ===
async function getAllFees() {
  try {
    const data = await fs.readFile(FEES_FILE, 'utf-8');
    return JSON.parse(data) || [];
  } catch (error) {
    console.error('Error reading fees:', error);
    return [];
  }
}

async function getFeesByTerm(term, year) {
  try {
    const fees = await getAllFees();
    return fees.filter(f => f.term === term && f.year === year);
  } catch (error) {
    console.error('Error filtering fees:', error);
    return [];
  }
}

async function createFee(feeData) {
  try {
    const fees = await getAllFees();
    const newFee = {
      id: `fee-${Date.now()}`,
      ...feeData,
      createdAt: new Date().toISOString(),
    };
    fees.push(newFee);
    await fs.writeFile(FEES_FILE, JSON.stringify(fees, null, 2));
    return newFee;
  } catch (error) {
    console.error('Error creating fee:', error);
    throw error;
  }
}

async function updateFee(feeId, updateData) {
  try {
    const fees = await getAllFees();
    const index = fees.findIndex(f => f.id === feeId);
    if (index === -1) throw new Error('Fee not found');
    
    fees[index] = { ...fees[index], ...updateData };
    await fs.writeFile(FEES_FILE, JSON.stringify(fees, null, 2));
    return fees[index];
  } catch (error) {
    console.error('Error updating fee:', error);
    throw error;
  }
}

// === INVOICES MANAGEMENT ===
async function getAllInvoices() {
  try {
    const data = await fs.readFile(INVOICES_FILE, 'utf-8');
    return JSON.parse(data) || [];
  } catch (error) {
    console.error('Error reading invoices:', error);
    return [];
  }
}

async function getStudentInvoices(studentId) {
  try {
    const invoices = await getAllInvoices();
    return invoices.filter(i => i.studentId === studentId);
  } catch (error) {
    console.error('Error getting student invoices:', error);
    return [];
  }
}

async function createInvoice(studentData) {
  try {
    const invoices = await getAllInvoices();
    const fees = await getAllFees();
    
    // Calculate total amount from selected fees
    const selectedFees = fees.filter(f => studentData.feeIds?.includes(f.id));
    const totalAmount = selectedFees.reduce((sum, f) => sum + f.amount, 0);

    const invoiceNumber = `INV-${Date.now()}`;
    const newInvoice = {
      id: invoiceNumber,
      invoiceNumber,
      studentId: studentData.studentId,
      studentName: studentData.studentName,
      studentNumber: studentData.studentNumber,
      class: studentData.class,
      fees: selectedFees,
      totalAmount,
      amountPaid: 0,
      balanceDue: totalAmount,
      status: 'PENDING', // PENDING, PARTIAL, PAID, OVERDUE
      term: studentData.term || 'TERM1',
      year: studentData.year || new Date().getFullYear(),
      dueDate: studentData.dueDate || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      createdAt: new Date().toISOString(),
      createdBy: studentData.createdBy,
      notes: studentData.notes || '',
    };

    invoices.push(newInvoice);
    await fs.writeFile(INVOICES_FILE, JSON.stringify(invoices, null, 2));
    return newInvoice;
  } catch (error) {
    console.error('Error creating invoice:', error);
    throw error;
  }
}

async function updateInvoiceStatus(invoiceId, newStatus) {
  try {
    const invoices = await getAllInvoices();
    const index = invoices.findIndex(i => i.id === invoiceId);
    if (index === -1) throw new Error('Invoice not found');
    
    invoices[index].status = newStatus;
    invoices[index].updatedAt = new Date().toISOString();
    await fs.writeFile(INVOICES_FILE, JSON.stringify(invoices, null, 2));
    return invoices[index];
  } catch (error) {
    console.error('Error updating invoice status:', error);
    throw error;
  }
}

// === PAYMENTS MANAGEMENT ===
async function getAllPayments() {
  try {
    const data = await fs.readFile(PAYMENTS_FILE, 'utf-8');
    return JSON.parse(data) || [];
  } catch (error) {
    console.error('Error reading payments:', error);
    return [];
  }
}

async function getStudentPayments(studentId) {
  try {
    const payments = await getAllPayments();
    return payments.filter(p => p.studentId === studentId);
  } catch (error) {
    console.error('Error getting student payments:', error);
    return [];
  }
}

async function recordPayment(paymentData) {
  try {
    const payments = await getAllPayments();
    const invoices = await getAllInvoices();

    const receiptNumber = `RCP-${Date.now()}`;
    const newPayment = {
      id: receiptNumber,
      receiptNumber,
      invoiceId: paymentData.invoiceId,
      studentId: paymentData.studentId,
      studentName: paymentData.studentName,
      amount: parseFloat(paymentData.amount),
      paymentMethod: paymentData.paymentMethod, // CASH, BANK_TRANSFER, CHEQUE, ONLINE
      referenceNumber: paymentData.referenceNumber || '',
      description: paymentData.description || '',
      status: 'COMPLETED',
      paymentDate: paymentData.paymentDate || new Date().toISOString().split('T')[0],
      recordedBy: paymentData.recordedBy,
      notes: paymentData.notes || '',
      createdAt: new Date().toISOString(),
    };

    payments.push(newPayment);
    await fs.writeFile(PAYMENTS_FILE, JSON.stringify(payments, null, 2));

    // Update invoice
    const invoiceIndex = invoices.findIndex(i => i.id === paymentData.invoiceId);
    if (invoiceIndex !== -1) {
      invoices[invoiceIndex].amountPaid = (invoices[invoiceIndex].amountPaid || 0) + newPayment.amount;
      invoices[invoiceIndex].balanceDue = invoices[invoiceIndex].totalAmount - invoices[invoiceIndex].amountPaid;
      
      // Update invoice status
      if (invoices[invoiceIndex].balanceDue <= 0) {
        invoices[invoiceIndex].status = 'PAID';
      } else {
        invoices[invoiceIndex].status = 'PARTIAL';
      }
      invoices[invoiceIndex].updatedAt = new Date().toISOString();
      await fs.writeFile(INVOICES_FILE, JSON.stringify(invoices, null, 2));
    }

    return newPayment;
  } catch (error) {
    console.error('Error recording payment:', error);
    throw error;
  }
}

async function getInvoicePayments(invoiceId) {
  try {
    const payments = await getAllPayments();
    return payments.filter(p => p.invoiceId === invoiceId);
  } catch (error) {
    console.error('Error getting invoice payments:', error);
    return [];
  }
}

// === RECEIPTS & REPORTS ===
async function generateReceipt(paymentId) {
  try {
    const payments = await getAllPayments();
    const payment = payments.find(p => p.id === paymentId);
    if (!payment) throw new Error('Payment not found');

    const invoices = await getAllInvoices();
    const invoice = invoices.find(i => i.id === payment.invoiceId);

    const receipt = {
      receiptNumber: payment.receiptNumber,
      receiptDate: payment.createdAt,
      invoiceNumber: invoice.invoiceNumber,
      studentName: payment.studentName,
      studentNumber: invoice.studentNumber,
      class: invoice.class,
      amount: payment.amount,
      paymentMethod: payment.paymentMethod,
      referenceNumber: payment.referenceNumber,
      description: payment.description,
      balanceDue: invoice.balanceDue,
      status: 'PROCESSED',
    };

    return receipt;
  } catch (error) {
    console.error('Error generating receipt:', error);
    throw error;
  }
}

async function getStudentStatement(studentId) {
  try {
    const invoices = await getAllInvoices();
    const payments = await getAllPayments();

    const studentInvoices = invoices.filter(i => i.studentId === studentId);
    const studentPayments = payments.filter(p => p.studentId === studentId);

    const totalInvoiced = studentInvoices.reduce((sum, i) => sum + i.totalAmount, 0);
    const totalPaid = studentPayments.reduce((sum, p) => sum + p.amount, 0);
    const totalBalance = totalInvoiced - totalPaid;

    return {
      studentId,
      totalInvoiced,
      totalPaid,
      totalBalance,
      invoiceCount: studentInvoices.length,
      paymentCount: studentPayments.length,
      invoices: studentInvoices,
      payments: studentPayments,
      statement: studentInvoices.map(inv => ({
        invoiceNumber: inv.invoiceNumber,
        date: inv.createdAt,
        description: `Fees - ${inv.term}`,
        amount: inv.totalAmount,
        paid: inv.amountPaid || 0,
        balance: inv.balanceDue,
        status: inv.status,
      })),
    };
  } catch (error) {
    console.error('Error generating statement:', error);
    throw error;
  }
}

// === ANALYTICS ===
async function getFeeAnalytics() {
  try {
    const invoices = await getAllInvoices();
    const payments = await getAllPayments();

    const totalInvoiced = invoices.reduce((sum, i) => sum + i.totalAmount, 0);
    const totalCollected = payments.reduce((sum, p) => sum + p.amount, 0);
    const totalOutstanding = invoices.reduce((sum, i) => sum + i.balanceDue, 0);

    const statusBreakdown = {
      paid: invoices.filter(i => i.status === 'PAID').length,
      partial: invoices.filter(i => i.status === 'PARTIAL').length,
      pending: invoices.filter(i => i.status === 'PENDING').length,
      overdue: invoices.filter(i => i.status === 'OVERDUE').length,
    };

    const paymentMethodBreakdown = {};
    payments.forEach(p => {
      paymentMethodBreakdown[p.paymentMethod] = (paymentMethodBreakdown[p.paymentMethod] || 0) + 1;
    });

    return {
      totalInvoiced,
      totalCollected,
      totalOutstanding,
      collectionRate: totalInvoiced > 0 ? ((totalCollected / totalInvoiced) * 100).toFixed(2) : 0,
      invoiceCount: invoices.length,
      paymentCount: payments.length,
      statusBreakdown,
      paymentMethodBreakdown,
    };
  } catch (error) {
    console.error('Error getting fee analytics:', error);
    throw error;
  }
}

module.exports = {
  initFeeFiles,
  getAllFees,
  getFeesByTerm,
  createFee,
  updateFee,
  getAllInvoices,
  getStudentInvoices,
  createInvoice,
  updateInvoiceStatus,
  getAllPayments,
  getStudentPayments,
  recordPayment,
  getInvoicePayments,
  generateReceipt,
  getStudentStatement,
  getFeeAnalytics,
};
