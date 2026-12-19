// Sample data for the prototype. Names, IDs and amounts are generic placeholders, not real people.

export const REQUIRED_DOCS = ['ID proof', 'Address proof', 'Income proof']

/** Earlier applications held by the Retail Loans unit. */
export const SOURCE_APPLICATIONS = [
  {
    unit: 'Retail Loans',
    loanNo: 'RL-300218',
    applicationNo: 'APP-1042',
    uniqueId: 'UID-4821-0097',
    data: {
      firstName: 'Sample',
      lastName: 'Customer A',
      age: 34,
      address: '12 Sample Street, Sample City',
      phone: '00000 00001',
      employer: 'Sample Employer Pvt Ltd',
      monthlyIncome: 75000,
      originalLoanAmount: 450000,
    },
    documents: ['ID proof', 'Address proof', 'Income proof'],
  },
  {
    unit: 'Retail Loans',
    loanNo: 'RL-300305',
    applicationNo: 'APP-1077',
    uniqueId: 'UID-1930-5521',
    data: {
      firstName: 'Sample',
      lastName: 'Customer B',
      age: 41,
      address: '48 Example Road, Sample Town',
      phone: '00000 00002',
      employer: 'Example Traders',
      monthlyIncome: 52000,
      originalLoanAmount: 200000,
    },
    // No income proof was filed with this earlier application.
    documents: ['ID proof', 'Address proof'],
  },
  {
    unit: 'Retail Loans',
    loanNo: 'RL-300411',
    applicationNo: 'APP-1103',
    uniqueId: 'UID-7765-0314',
    data: {
      firstName: 'Sample',
      lastName: 'Customer C',
      age: 29,
      address: '7 Placeholder Lane, Sample Village',
      phone: '00000 00003',
      employer: 'Placeholder Services',
      monthlyIncome: 38000,
      originalLoanAmount: 120000,
    },
    documents: ['ID proof'],
  },
]
