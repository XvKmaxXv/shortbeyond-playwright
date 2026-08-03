import { faker } from '@faker-js/faker';

export const getUser = () => {
    const firstName = faker.person.firstName()
    const lastName = faker.person.lastName()
    const fullName = firstName + ' ' + lastName
    const email = faker.internet.email({ firstName, lastName }).toLowerCase() // 'Jeanne.Doe63@yahoo.com'


    return {
        name: fullName,
        email: email,
        password: 'pwd123'
    }
}

export const getUserWithLink = () => {
    const firstName = faker.person.firstName()
    const lastName = faker.person.lastName()
    const fullName = firstName + ' ' + lastName
    const email = faker.internet.email({ firstName, lastName }).toLowerCase() // 'Jeanne.Doe63@yahoo.com'


    return {
        name: fullName,
        email: email,
        password: 'pwd123' ,
        link: {
            original_url: faker.internet.url(),
            title: faker.music.album()
        }
    }
}

export const getUserWithLinks = (linksCount = 1) => {
    const firstName = faker.person.firstName()
    const lastName = faker.person.lastName()
    const fullName = firstName + ' ' + lastName
    const email = faker.internet.email({ firstName, lastName }).toLowerCase() // 'Jeanne.Doe63@yahoo.com'

    return {
        name: fullName,
        email: email,
        password: 'pwd123' ,
        links: faker.helpers.multiple(()=> ({
            original_url: faker.internet.url(),
            title: faker.music.album()
        }), {count: linksCount})
    }
}
