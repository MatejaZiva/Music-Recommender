



export default function removeDuplicates(files)
{   

    const final = new Set()

    files.filter(file =>
        {//posto has ako je objekat gleda po refernci a po vrednosti gleda po samoj vrednosti

            if(final.has(file.originalname))
                return false

            final.add(file.originalname)
            
            return true
        })
        console.log("Nema duplikata: ")
        console.log(final)

        return final
}