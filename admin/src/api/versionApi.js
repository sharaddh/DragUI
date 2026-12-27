import api from "./axios";

export const createVersion =
async(
 componentId,
 changelog,
 code,
 props
)=>{

 const res =
  await api.post(
   `/versions/${componentId}`,
   {
    changelog,
    code,
    props
   }
  );

 return res.data;

};
