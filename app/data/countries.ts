export interface CountryEntry {
  name: string
  /** Destination identifier used in URLs, maps and quiz answers. */
  code: string
  parentCode?: string
  capital?: string
  language?: string
  covered?: boolean
  continent: string
  imageUrl?: string
  unsplashId?: string
  credit?: { author: string; file: string; license: string }
}

const sb = (code: string) =>
  `https://gwllhuiiztwhwftdldck.supabase.co/storage/v1/object/public/images/countries/${code.toLowerCase()}.jpg`

export const countries: CountryEntry[] = [
  { name: "Albania", code: "AL", continent: "EU", imageUrl: sb("AL"), unsplashId: "3FExIuhhZ3g" },
  { name: "Andorra", code: "AD", continent: "EU", imageUrl: sb("AD"), unsplashId: "3gYKw3uAOwU" },
  { name: "Armenia", code: "AM", continent: "AS", imageUrl: sb("AM"),
    credit: { author: "Alexander Naumov", file: "Noravank_panorama.jpg", license: "by/3.0" } },
  { name: "Argentina", code: "AR", continent: "SA", imageUrl: sb("AR"), unsplashId: "lYv3hXpFdeY" },
  { name: "Australia", code: "AU", continent: "OC", imageUrl: sb("AU"), unsplashId: "jK9dT34TfuI" },
  { name: "Austria", code: "AT", continent: "EU", imageUrl: sb("AT"), unsplashId: "9DgwO_ihqL0" },
  { name: "Bangladesh", code: "BD", continent: "AS", imageUrl: sb("BD"), unsplashId: "AMqrW1Sxx3g" },
  { name: "Belgium", code: "BE", continent: "EU", imageUrl: sb("BE"), unsplashId: "oCIat8vWkEk" },
  { name: "Bhutan", code: "BT", continent: "AS", imageUrl: sb("BT"), unsplashId: "ZdwVvRdel8A" },
  { name: "Bolivia", code: "BO", continent: "SA", imageUrl: sb("BO"), unsplashId: "JlLFykfuXcQ" },
  { name: "Botswana", code: "BW", continent: "AF", imageUrl: sb("BW"), unsplashId: "4ZCA3xukIso" },
  { name: "Brazil", code: "BR", continent: "SA", imageUrl: sb("BR"), unsplashId: "7F65HDP0-E0" },
  { name: "Bulgaria", code: "BG", continent: "EU", imageUrl: sb("BG"), unsplashId: "EFVuZbNYbG8" },
  { name: "Cambodia", code: "KH", continent: "AS", imageUrl: sb("KH"), unsplashId: "OvEr7BwXxxg" },
  { name: "Canada", code: "CA", continent: "NA", imageUrl: sb("CA"), unsplashId: "oMneOBYhJxY" },
  { name: "Chile", code: "CL", continent: "SA", imageUrl: sb("CL"), unsplashId: "5keBPelO5lk" },
  { name: "China", code: "CN", continent: "AS", imageUrl: sb("CN"), unsplashId: "_8EFj6ISA08" },
  { name: "Colombia", code: "CO", continent: "SA", imageUrl: sb("CO"), unsplashId: "XV4XUU7gWlk" },
  { name: "Costa Rica", code: "CR", continent: "NA", imageUrl: sb("CR"), unsplashId: "4jgWVpKHO_4" },
  { name: "Croatia", code: "HR", continent: "EU", imageUrl: sb("HR"), unsplashId: "RvDc461s1EI" },
  { name: "Cyprus", code: "CY", continent: "EU", imageUrl: sb("CY"),
    credit: { author: "Evgeniy Isaev", file: "Sunset_at_Petra_tou_Romiou_(15547156998).jpg", license: "by/2.0" } },
  { name: "Czechia", code: "CZ", continent: "EU", imageUrl: sb("CZ"), unsplashId: "Kgt2l8dq8tE" },
  { name: "Denmark", code: "DK", continent: "EU", imageUrl: sb("DK"), unsplashId: "3_ZGrsirryY" },
  { name: "Dominican Republic", code: "DO", continent: "NA", imageUrl: sb("DO"), unsplashId: "gNRnSIiwkC0" },
  { name: "Ecuador", code: "EC", continent: "SA", imageUrl: sb("EC"), unsplashId: "zcyiFpt0E_E" },
  { name: "Egypt", code: "EG", continent: "AF", imageUrl: sb("EG"), unsplashId: "pwMbtwA9LRc" },
  { name: "Estonia", code: "EE", continent: "EU", imageUrl: sb("EE"), unsplashId: "NyIBNMueUQI" },
  { name: "Eswatini", code: "SZ", continent: "AF", imageUrl: sb("SZ"), unsplashId: "_iXh2_L5qBI" },
  { name: "Finland", code: "FI", continent: "EU", imageUrl: sb("FI"), unsplashId: "bpDJvls-h-0" },
  { name: "France", code: "FR", continent: "EU", imageUrl: sb("FR"), unsplashId: "R5scocnOOdM" },
  { name: "Georgia", code: "GE", continent: "AS", imageUrl: sb("GE"),
    credit: { author: "Philipp Weigell", file: "Kazbeg_Panorama.jpg", license: "by/3.0" } },
  { name: "Germany", code: "DE", continent: "EU", imageUrl: sb("DE"), unsplashId: "g_gwdpsCVAY" },
  { name: "Ghana", code: "GH", continent: "AF", imageUrl: sb("GH"), unsplashId: "TRl1rfuI8Gk" },
  { name: "Greece", code: "GR", continent: "EU", imageUrl: sb("GR"), unsplashId: "yqBvJJ8jGBQ" },
  { name: "Greenland", code: "GL", continent: "NA", imageUrl: sb("GL"), unsplashId: "StwKASUXr5Q" },
  { name: "Guatemala", code: "GT", continent: "NA", imageUrl: sb("GT"), unsplashId: "Lej_-3cke2c" },
  { name: "Hawaii", code: "US-HI", parentCode: "US", continent: "OC", capital: "Honolulu", language: "English, Hawaiian", covered: true,
    imageUrl: "/images/destinations/us-hi.jpg", credit: { author: "Jeff Kubina", file: "Na_Pali_Coast,_Kauai,_Hawaii.jpg", license: "by-sa/2.0" } },
  { name: "Hungary", code: "HU", continent: "EU", imageUrl: sb("HU"), unsplashId: "sMyQb3i9bNA" },
  { name: "Iceland", code: "IS", continent: "EU", imageUrl: sb("IS"), unsplashId: "zNN6ubHmruI" },
  { name: "India", code: "IN", continent: "AS", imageUrl: sb("IN"), unsplashId: "nE2gf1scItI" },
  { name: "Indonesia", code: "ID", continent: "AS", imageUrl: sb("ID"), unsplashId: "aB46yUmsMp0" },
  { name: "Ireland", code: "IE", continent: "EU", imageUrl: sb("IE"), unsplashId: "sKm0RZjOgIE" },
  { name: "Israel", code: "IL", continent: "AS", imageUrl: sb("IL"), unsplashId: "ecIZe6MdUH8" },
  { name: "Italy", code: "IT", continent: "EU", imageUrl: sb("IT"), unsplashId: "EZT6qusWOBQ" },
  { name: "Japan", code: "JP", continent: "AS", imageUrl: sb("JP"), unsplashId: "E_eWwM29wfU" },
  { name: "Jordan", code: "JO", continent: "AS", imageUrl: sb("JO"), unsplashId: "sYMgkKkHpGI" },
  { name: "Kenya", code: "KE", continent: "AF", imageUrl: sb("KE"), unsplashId: "DWXR-nAbxCk" },
  { name: "Kyrgyzstan", code: "KG", continent: "AS", imageUrl: sb("KG"), unsplashId: "4dZnL_Da9gk" },
  { name: "La Réunion", code: "RE", parentCode: "FR", continent: "AF", capital: "Saint-Denis", language: "French", covered: true,
    imageUrl: "/images/destinations/re.jpg", credit: { author: "Bbb", file: "ReU_CirqueMafat_panoMaido.jpg", license: "by-sa/3.0" } },
  { name: "Latvia", code: "LV", continent: "EU", imageUrl: sb("LV"), unsplashId: "uft-MemToy0" },
  { name: "Lesotho", code: "LS", continent: "AF", imageUrl: sb("LS"), unsplashId: "-YtkaWPrJQM" },
  { name: "Lithuania", code: "LT", continent: "EU", imageUrl: sb("LT"), unsplashId: "NMV4RIqrP-A" },
  { name: "Luxembourg", code: "LU", continent: "EU", imageUrl: sb("LU"), unsplashId: "FPdyoYNdvaM" },
  { name: "Madagascar", code: "MG", continent: "AF", imageUrl: sb("MG"), unsplashId: "yPSbirjJWzs" },
  { name: "Malaysia", code: "MY", continent: "AS", imageUrl: sb("MY"), unsplashId: "arO-dPwRolA" },
  { name: "Mexico", code: "MX", continent: "NA", imageUrl: sb("MX"), unsplashId: "uILhNE1VcwA" },
  { name: "Mongolia", code: "MN", continent: "AS", imageUrl: sb("MN"), unsplashId: "yhbanN00pb8" },
  { name: "Morocco", code: "MA", continent: "AF", imageUrl: sb("MA"),
    credit: { author: "Christophe Guilloux", file: "Vall%C3%A9e_des_Gorges_du_Dad%C3%A8s.jpg", license: "by-sa/3.0" } },
  { name: "Montenegro", code: "ME", continent: "EU", imageUrl: sb("ME"), unsplashId: "_nupO8tu6sg" },
  { name: "Nepal", code: "NP", continent: "AS", imageUrl: sb("NP"), unsplashId: "dstd4DoLQ90" },
  { name: "Netherlands", code: "NL", continent: "EU", imageUrl: sb("NL"), unsplashId: "kNmlCjM3apA" },
  { name: "New Zealand", code: "NZ", continent: "OC", imageUrl: sb("NZ"), unsplashId: "73F4pKoUkM0" },
  { name: "Nigeria", code: "NG", continent: "AF", imageUrl: sb("NG"), unsplashId: "67ruAEYmp4c" },
  { name: "North Macedonia", code: "MK", continent: "EU", imageUrl: sb("MK"), unsplashId: "DULgmeMAtzQ" },
  { name: "Norway", code: "NO", continent: "EU", imageUrl: sb("NO"), unsplashId: "khbjgGAerPU" },
  { name: "Palestine", code: "PS", continent: "AS", imageUrl: sb("PS"), unsplashId: "ecIZe6MdUH8" },
  { name: "Panama", code: "PA", continent: "NA", imageUrl: sb("PA"), unsplashId: "0loy9XzGkAI" },
  { name: "Paraguay", code: "PY", continent: "SA", imageUrl: sb("PY"),
    credit: { author: "Greg Schechter", file: "Jesuit_Ruins_of_Trinidad_-_Flickr_-_GregTheBusker_(1).jpg", license: "by/2.0" } },
  { name: "Peru", code: "PE", continent: "SA", imageUrl: sb("PE"),
    credit: { author: "Pedro Szekely", file: "Machu_Picchu,_Peru.jpg", license: "by-sa/2.0" } },
  { name: "Philippines", code: "PH", continent: "AS", imageUrl: sb("PH"), unsplashId: "9ZXHUr5aCwM" },
  { name: "Poland", code: "PL", continent: "EU", imageUrl: sb("PL"), unsplashId: "VpCHHjbUJvY" },
  { name: "Portugal", code: "PT", continent: "EU", imageUrl: sb("PT"), unsplashId: "gOLCAOuc7iA" },
  { name: "Romania", code: "RO", continent: "EU", imageUrl: sb("RO"), unsplashId: "vYi0kzbK4sU" },
  { name: "Russia", code: "RU", continent: "EU", imageUrl: sb("RU"), unsplashId: "B_F3hj-Z_Sc" },
  { name: "Rwanda", code: "RW", continent: "AF", imageUrl: sb("RW"), unsplashId: "z-lNmXoXt-k" },
  { name: "Senegal", code: "SN", continent: "AF", imageUrl: sb("SN"), unsplashId: "7OVL_rjXSSM" },
  { name: "Serbia", code: "RS", continent: "EU", imageUrl: sb("RS"), unsplashId: "xHnomVS0SiU" },
  { name: "Singapore", code: "SG", continent: "AS", imageUrl: sb("SG"), unsplashId: "7ryPpZK1qV8" },
  { name: "Slovakia", code: "SK", continent: "EU", imageUrl: sb("SK"), unsplashId: "RErhr8r1q6s" },
  { name: "Slovenia", code: "SI", continent: "EU", imageUrl: sb("SI"), unsplashId: "pOWBHdgy1Lo" },
  { name: "South Africa", code: "ZA", continent: "AF", imageUrl: sb("ZA"), unsplashId: "04-C1NZk1hE" },
  { name: "South Korea", code: "KR", continent: "AS", imageUrl: sb("KR"), unsplashId: "5htrsUUbFGI" },
  { name: "Spain", code: "ES", continent: "EU", imageUrl: sb("ES"), unsplashId: "VbLTNceBTFE" },
  { name: "Sri Lanka", code: "LK", continent: "AS", imageUrl: sb("LK"), unsplashId: "jpTT_SAU034" },
  { name: "Sweden", code: "SE", continent: "EU", imageUrl: sb("SE"), unsplashId: "EqtvTJ-ufnM" },
  { name: "Switzerland", code: "CH", continent: "EU", imageUrl: sb("CH"), unsplashId: "V7WkmXntA8M" },
  { name: "Taiwan", code: "TW", continent: "AS", imageUrl: sb("TW"), unsplashId: "au3CYbd7vCU" },
  { name: "Tanzania", code: "TZ", continent: "AF", imageUrl: sb("TZ"), unsplashId: "B8QoatPKAJg" },
  { name: "Thailand", code: "TH", continent: "AS", imageUrl: sb("TH"), unsplashId: "sydwCr54rf0" },
  { name: "Tunisia", code: "TN", continent: "AF", imageUrl: sb("TN"), unsplashId: "NULfCuLFTLg" },
  { name: "Turkey", code: "TR", continent: "AS", imageUrl: sb("TR"), unsplashId: "WA1u0scVLZU" },
  { name: "Uganda", code: "UG", continent: "AF", imageUrl: sb("UG"), unsplashId: "wrM9TOVDSrs" },
  { name: "Ukraine", code: "UA", continent: "EU", imageUrl: sb("UA"), unsplashId: "50vvwcNFFzU" },
  { name: "United Arab Emirates", code: "AE", continent: "AS", imageUrl: sb("AE"), unsplashId: "Fr6zexbmjmc" },
  { name: "United Kingdom", code: "GB", continent: "EU", imageUrl: sb("GB"), unsplashId: "6b3r1WAjPBI" },
  { name: "United States", code: "US", continent: "NA", imageUrl: sb("US"), unsplashId: "UM8bURrginM" },
  { name: "Uruguay", code: "UY", continent: "SA", imageUrl: sb("UY"), unsplashId: "YqUW7fT5NwM" },
  { name: "Vietnam", code: "VN", continent: "AS", imageUrl: sb("VN"), unsplashId: "vcu-OZBxxRk" },
  { name: "Zimbabwe", code: "ZW", continent: "AF", imageUrl: sb("ZW"),
    credit: { author: "Chris Eason", file: "Victoria_Falls_from_Zimbabwe.jpg", license: "by/2.0" } },
]

const parents = new Map(countries.map(entry => [entry.code, entry.parentCode]))

// A territory and its parent can both describe the same photo.
export function isDistinctAnswer(answer: string, option: string) {
  return answer !== option && parents.get(answer) !== option && parents.get(option) !== answer
}
