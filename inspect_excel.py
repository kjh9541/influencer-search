import pandas as pd

try:
    df = pd.read_excel(r'c:\Users\juhee\OneDrive\바탕 화면\TEST\인플루언서 검색\merged_20251130.xlsx')
    print("Columns:", df.columns.tolist())
    print("First 3 rows:")
    print(df.head(3).to_string())
    print("Total rows:", len(df))
except Exception as e:
    print("Error:", e)
