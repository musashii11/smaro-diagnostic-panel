import {createSlice,createAsyncThunk} from "@reduxjs/toolkit";
import {OptionTypes} from "@/types/options/OptionTypes";
import {api} from "@/api/api";
import {DiagnosticsCenterOptionsTypes} from "@/types/options/DiagnosticsCenterOptionsTypes";


interface InitialStateTypes extends  OptionTypes {
    isLoading:boolean;
    diagnostic_options:DiagnosticsCenterOptionsTypes
}
const initialState:InitialStateTypes = {
    isLoading:false,
    diagnostic_options: {
        report_types: [],
        status: [],
        diagnostic_types: [],
        imaging_equipments: [],
    }
}

export const fetchDiagnosticOptions = createAsyncThunk(
  "FETCH_DIAGNOSTIC_OPTIONS",
  async (_, {dispatch}) => {
      const options = {
          report_types: [],
            status: [],
            diagnostic_types: [],
            imaging_equipments: [],
      };
    try {
      dispatch(setIsLoading(true));

      const {status:apiStatus, data: apiData} = await api.get("",{});
      if (apiStatus === 200) {
        const {status, data} = apiData;
        if (status === 200) {
          return data;
        } else {
          return options;
        }
      } else {
        return options;
      }
    } catch (e) {
      return options;
    }
  },
);

const optionSlice = createSlice({
    name:"options",
    initialState: initialState,
    reducers: {
         setIsLoading: (state, action) => {
           state.isLoading = action.payload;
        },
    },
    extraReducers: builder => {
        builder.addCase(fetchDiagnosticOptions.pending, state => {
          state.isLoading = true;
        });
        builder.addCase(fetchDiagnosticOptions.fulfilled, (state, action) => {
          state.isLoading = false;
          state.diagnostic_options = action.payload;
        });
        builder.addCase(fetchDiagnosticOptions.rejected, state => {
          state.isLoading = false;
        });
    }
});

export const {setIsLoading} = optionSlice.actions;

export default optionSlice.reducer;
