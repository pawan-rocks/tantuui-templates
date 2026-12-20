/** Remembers the employee list query string so "back to list" restores filters and page. */
let lastSearch = "";

export const setLastEmployeeSearch = (search: string) => { lastSearch = search; };

export const employeesListPath = () => (lastSearch ? `/employees?${lastSearch}` : "/employees");
