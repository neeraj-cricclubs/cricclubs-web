import moment from "moment";

export const formInitialValues = {
  name: '',
  startDate: `${moment().format('YYYY-MM-DD')}T00:00:00Z`,
  divisionCount: '',
  //   divisions: [''],
};
