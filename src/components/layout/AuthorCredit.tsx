/* Muallif bloki: ~/Desktop/ozodbek-seo/build.py dan yaratilgan, qo'lda o'zgartirmang. */
const URL = "https://xcoder.uz/ozodbek-yusupov";
const LD = "{\"@context\":\"https://schema.org\",\"@graph\":[{\"@type\":\"WebSite\",\"@id\":\"https://speedtyper.uz/#website\",\"url\":\"https://speedtyper.uz/\",\"name\":\"SpeedTyper\",\"description\":\"Tez yozish testi va real vaqtli poygalar: o‘zbek, rus va ingliz tillarida.\",\"inLanguage\":\"uz\",\"creator\":{\"@id\":\"https://ozodbeksobirjonovich.uz/#person\"}},{\"@type\":\"SoftwareApplication\",\"@id\":\"https://speedtyper.uz/#app\",\"name\":\"SpeedTyper\",\"url\":\"https://speedtyper.uz/\",\"description\":\"Tez yozish testi va real vaqtli poygalar: o‘zbek, rus va ingliz tillarida.\",\"applicationCategory\":\"WebApplication\",\"operatingSystem\":\"Web\",\"creator\":{\"@id\":\"https://ozodbeksobirjonovich.uz/#person\"}},{\"@type\":\"Person\",\"@id\":\"https://ozodbeksobirjonovich.uz/#person\",\"name\":\"Ozodbek Yusupov\",\"alternateName\":[\"Ozodbek Sobirjonovich\",\"Ozodbek Yusupoff\",\"Ozodbek Sobirjonovich Yusupov\",\"Yusupov Ozodbek\",\"Озодбек Юсупов\",\"Озодбек Собиржонович\",\"Ozodbek\"],\"url\":\"https://xcoder.uz/ozodbek-yusupov\",\"jobTitle\":\"Full-stack dasturchi va AI muhandisi\",\"worksFor\":{\"@type\":\"Organization\",\"name\":\"Sensorika Academy\",\"url\":\"https://sensorika.academy\"},\"telephone\":\"+998913323431\"}]}";

export const AUTHOR = { authors: [{ name: "Ozodbek Yusupov (Ozodbek Sobirjonovich)", url: URL }], creator: "Ozodbek Yusupov" };

export function AuthorLd() {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: LD }} />;
}

export function AuthorCredit() {
  return (
    <span data-author-credit="">
      <a href={URL} rel="author" style={{ textDecoration: "underline" }}>Ozodbek Sobirjonovich</a> tomonidan ishlab chiqarilgan
    </span>
  );
}
